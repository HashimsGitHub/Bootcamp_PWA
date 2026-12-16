import { Router, IRequest } from 'itty-router';
import { hashPin, verifyPin, signToken, verifyToken, DUMMY_PIN_HASH } from './auth';

export interface Env {
  DB: D1Database; // Cloudflare D1 database (binding defined in wrangler.toml)
  AUTH_SECRET: string; // signs login tokens; set by `npm run setup` (or .dev.vars locally)
  ALLOW_REGISTRATION?: string; // "false" disables new sign-ups (see wrangler.toml)
}

type AuthedRequest = IRequest & { userId: number };

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

const error = (status: number, message: string) => json({ error: message }, status);

const readBody = async (req: IRequest): Promise<Record<string, any>> => {
  try {
    const body = await req.json();
    return body && typeof body === 'object' ? (body as Record<string, any>) : {};
  } catch {
    return {};
  }
};

// Trim a value to a string no longer than `max` characters
const text = (value: unknown, max = 200): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

// Middleware: reject requests without a valid token and expose `req.userId`
const withUser = async (req: IRequest, env: Env) => {
  if (!env.AUTH_SECRET) return error(500, 'Server is not configured: AUTH_SECRET is missing');
  const header = req.headers.get('Authorization') ?? '';
  const userId = header.startsWith('Bearer ') ? await verifyToken(header.slice(7), env.AUTH_SECRET) : null;
  if (userId === null) return error(401, 'Unauthorized');
  (req as AuthedRequest).userId = userId;
};

const router = Router();

// ========== AUTH ==========

router.post('/api/auth/register', async (req: IRequest, env: Env) => {
  if (!env.AUTH_SECRET) return error(500, 'Server is not configured: AUTH_SECRET is missing');
  if (env.ALLOW_REGISTRATION === 'false') return error(403, 'Registration is disabled');

  const body = await readBody(req);
  const username = text(body.username, 30);
  const pin = typeof body.pin === 'string' ? body.pin : '';

  if (!/^[A-Za-z0-9_.-]{3,30}$/.test(username)) {
    return error(400, 'Username must be 3-30 characters: letters, numbers, . _ -');
  }
  if (!/^\d{4}$/.test(pin)) return error(400, 'PIN must be exactly 4 digits');

  try {
    const result = await env.DB.prepare('INSERT INTO users (username, pin_hash) VALUES (?, ?)')
      .bind(username, await hashPin(pin))
      .run();
    const user = { id: result.meta.last_row_id as number, username };
    return json({ success: true, user, token: await signToken(user.id, env.AUTH_SECRET) }, 201);
  } catch (err: any) {
    if (String(err?.message).includes('UNIQUE')) return error(409, 'Username already taken');
    return error(500, 'Registration failed');
  }
});

router.post('/api/auth/login', async (req: IRequest, env: Env) => {
  if (!env.AUTH_SECRET) return error(500, 'Server is not configured: AUTH_SECRET is missing');

  const body = await readBody(req);
  const username = text(body.username, 30);
  const pin = typeof body.pin === 'string' ? body.pin : '';
  if (!username || !pin) return error(400, 'Username and PIN are required');

  const user = await env.DB.prepare(
    'SELECT id, username, pin_hash, failed_attempts, locked_until FROM users WHERE username = ?'
  )
    .bind(username)
    .first<{ id: number; username: string; pin_hash: string; failed_attempts: number; locked_until: number }>();

  if (user && user.locked_until > Date.now()) {
    return error(429, 'Too many failed attempts. Try again in a few minutes.');
  }

  // Hash even when the user does not exist so response times do not reveal valid usernames
  const valid = await verifyPin(pin, user?.pin_hash ?? DUMMY_PIN_HASH);

  if (!user || !valid) {
    if (user) {
      const attempts = user.failed_attempts + 1;
      const lock = attempts >= MAX_FAILED_ATTEMPTS;
      await env.DB.prepare('UPDATE users SET failed_attempts = ?, locked_until = ? WHERE id = ?')
        .bind(lock ? 0 : attempts, lock ? Date.now() + LOCKOUT_MS : 0, user.id)
        .run();
    }
    return error(401, 'Invalid username or PIN');
  }

  await env.DB.prepare('UPDATE users SET failed_attempts = 0, locked_until = 0 WHERE id = ?').bind(user.id).run();
  return json({
    success: true,
    user: { id: user.id, username: user.username },
    token: await signToken(user.id, env.AUTH_SECRET),
  });
});

// Permanently delete the signed-in user and all of their data
router.delete('/api/account', withUser, async (req: IRequest, env: Env) => {
  await env.DB.prepare('DELETE FROM users WHERE id = ?').bind((req as AuthedRequest).userId).run();
  return json({ success: true });
});

// ========== DASHBOARD ==========

router.get('/api/dashboard', withUser, async (req: IRequest, env: Env) => {
  const { userId } = req as AuthedRequest;
  const row = await env.DB.prepare(
    `SELECT
       (SELECT COUNT(*) FROM grocery WHERE user_id = ? AND purchased = 0) AS groceryToBuy,
       (SELECT COUNT(*) FROM appointments WHERE user_id = ?) AS appointments,
       (SELECT COUNT(*) FROM tasks WHERE user_id = ? AND completed = 0) AS tasksPending`
  )
    .bind(userId, userId, userId)
    .first();
  return json({ dashboard: row });
});

// ========== GROCERY ==========

router.get('/api/grocery', withUser, async (req: IRequest, env: Env) => {
  const { results } = await env.DB.prepare(
    'SELECT id, item, quantity, category, purchased, created_at FROM grocery WHERE user_id = ? ORDER BY purchased, id DESC'
  )
    .bind((req as AuthedRequest).userId)
    .all();
  return json({ items: results });
});

router.post('/api/grocery', withUser, async (req: IRequest, env: Env) => {
  const body = await readBody(req);
  const item = text(body.item, 100);
  if (!item) return error(400, 'Item is required');

  const result = await env.DB.prepare('INSERT INTO grocery (user_id, item, quantity, category) VALUES (?, ?, ?, ?)')
    .bind((req as AuthedRequest).userId, item, text(body.quantity, 40), text(body.category, 40) || 'General')
    .run();
  return json({ success: true, id: result.meta.last_row_id }, 201);
});

router.patch('/api/grocery/:id/toggle', withUser, async (req: IRequest, env: Env) => {
  await env.DB.prepare('UPDATE grocery SET purchased = 1 - purchased WHERE id = ? AND user_id = ?')
    .bind(req.params.id, (req as AuthedRequest).userId)
    .run();
  return json({ success: true });
});

router.delete('/api/grocery/:id', withUser, async (req: IRequest, env: Env) => {
  await env.DB.prepare('DELETE FROM grocery WHERE id = ? AND user_id = ?')
    .bind(req.params.id, (req as AuthedRequest).userId)
    .run();
  return json({ success: true });
});

// ========== APPOINTMENTS ==========

router.get('/api/appointments', withUser, async (req: IRequest, env: Env) => {
  const { results } = await env.DB.prepare(
    'SELECT id, title, description, start_time, end_time, location FROM appointments WHERE user_id = ? ORDER BY start_time'
  )
    .bind((req as AuthedRequest).userId)
    .all();
  return json({ appointments: results });
});

router.post('/api/appointments', withUser, async (req: IRequest, env: Env) => {
  const body = await readBody(req);
  const title = text(body.title, 100);
  const startTime = text(body.start_time, 40);
  if (!title || !startTime) return error(400, 'Title and start_time are required');

  const result = await env.DB.prepare(
    'INSERT INTO appointments (user_id, title, description, start_time, end_time, location) VALUES (?, ?, ?, ?, ?, ?)'
  )
    .bind(
      (req as AuthedRequest).userId,
      title,
      text(body.description, 1000),
      startTime,
      text(body.end_time, 40),
      text(body.location, 200)
    )
    .run();
  return json({ success: true, id: result.meta.last_row_id }, 201);
});

router.delete('/api/appointments/:id', withUser, async (req: IRequest, env: Env) => {
  await env.DB.prepare('DELETE FROM appointments WHERE id = ? AND user_id = ?')
    .bind(req.params.id, (req as AuthedRequest).userId)
    .run();
  return json({ success: true });
});

// ========== TASKS ==========

router.get('/api/tasks', withUser, async (req: IRequest, env: Env) => {
  const { results } = await env.DB.prepare(
    'SELECT id, title, description, priority, due_date, completed FROM tasks WHERE user_id = ? ORDER BY completed, id DESC'
  )
    .bind((req as AuthedRequest).userId)
    .all();
  return json({ tasks: results });
});

router.post('/api/tasks', withUser, async (req: IRequest, env: Env) => {
  const body = await readBody(req);
  const title = text(body.title, 100);
  if (!title) return error(400, 'Title is required');

  const priority = ['Low', 'Medium', 'High'].includes(body.priority) ? body.priority : 'Medium';
  const result = await env.DB.prepare(
    'INSERT INTO tasks (user_id, title, description, priority, due_date) VALUES (?, ?, ?, ?, ?)'
  )
    .bind((req as AuthedRequest).userId, title, text(body.description, 1000), priority, text(body.due_date, 20))
    .run();
  return json({ success: true, id: result.meta.last_row_id }, 201);
});

router.patch('/api/tasks/:id/toggle', withUser, async (req: IRequest, env: Env) => {
  await env.DB.prepare('UPDATE tasks SET completed = 1 - completed WHERE id = ? AND user_id = ?')
    .bind(req.params.id, (req as AuthedRequest).userId)
    .run();
  return json({ success: true });
});

router.delete('/api/tasks/:id', withUser, async (req: IRequest, env: Env) => {
  await env.DB.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?')
    .bind(req.params.id, (req as AuthedRequest).userId)
    .run();
  return json({ success: true });
});

// ========== MISC ==========

router.get('/api/health', () => json({ status: 'ok' }));
router.all('*', () => error(404, 'Not Found'));

export default {
  fetch: (req: Request, env: Env, ctx: ExecutionContext) => router.handle(req, env, ctx),
};
