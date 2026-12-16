import { Router } from 'itty-router';

interface Env {
  home_helper: D1Database;
  ENVIRONMENT: string;
}

interface AuthContext {
  userId: number;
  username: string;
}

const router = Router();

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
};

const json = (body: unknown, init?: ResponseInit) =>
  new Response(JSON.stringify(body), {
    ...init,
    headers: { 'Content-Type': 'application/json', ...corsHeaders, ...init?.headers },
  });

const error = (status: number, message: string) =>
  json({ error: message }, { status });

// Utility function to hash PIN (in production, use proper bcrypt)
const hashPin = (pin: string): string => pin; // Note: implement proper hashing in production

// Auth middleware
const requireAuth = async (req: Request, env: Env): Promise<AuthContext | null> => {
  const token = req.headers.get('Authorization')?.replace('Bearer ', '');
  if (!token) return null;

  try {
    // Simple base64 encoding of userId - in production, use JWT
    const [userId] = JSON.parse(atob(token));
    return { userId, username: '' };
  } catch {
    return null;
  }
};

// ========== AUTH ENDPOINTS ==========

// Register user
router.post('/api/auth/register', async (req: Request, env: Env) => {
  const { username, pin } = await req.json() as { username: string; pin: string };

  if (!username?.trim() || !pin) {
    return error(400, 'Username and PIN are required');
  }

  if (!/^\d{4}$/.test(pin)) {
    return error(400, 'PIN must be exactly 4 digits');
  }

  try {
    const result = await env.home_helper.prepare(
      'INSERT INTO homehelper_users (username, pin) VALUES (?, ?)'
    ).bind(username.trim(), pin).run();

    const user = await env.home_helper.prepare(
      'SELECT id, username FROM homehelper_users WHERE username = ?'
    ).bind(username.trim()).first();

    if (!user) {
      return error(500, 'Registration failed');
    }

    const token = btoa(JSON.stringify([user.id]));
    return json({ success: true, user, token }, { status: 201 });
  } catch (err: any) {
    if (err.message?.includes('UNIQUE')) {
      return error(409, 'Username already taken');
    }
    return error(500, 'Registration failed');
  }
});

// Login user
router.post('/api/auth/login', async (req: Request, env: Env) => {
  const { username, pin } = await req.json() as { username: string; pin: string };

  if (!username?.trim() || !pin) {
    return error(400, 'Username and PIN are required');
  }

  const user = await env.home_helper.prepare(
    'SELECT id, username FROM homehelper_users WHERE username = ? COLLATE NOCASE AND pin = ?'
  ).bind(username.trim(), pin).first();

  if (!user) {
    return error(401, 'Invalid username or PIN');
  }

  const token = btoa(JSON.stringify([user.id]));
  return json({ success: true, user, token });
});

// ========== DASHBOARD ENDPOINTS ==========

// Get dashboard data
router.get('/api/dashboard', async (req: Request, env: Env) => {
  const auth = await requireAuth(req, env);
  if (!auth) return error(401, 'Unauthorized');

  const result = await env.home_helper.prepare(`
    SELECT
      'grocery' as type, id, item, quantity, category, purchased, created_at, NULL, NULL, NULL, NULL
    FROM grocery WHERE user_id = ?
    UNION ALL
    SELECT
      'appointment' as type, id, title, description, start_time, end_time, location, created_at, NULL, NULL, NULL
    FROM appointments WHERE user_id = ?
    UNION ALL
    SELECT
      'task' as type, id, title, description, priority, due_date, completed, created_at, NULL, NULL, NULL
    FROM tasks WHERE user_id = ?
  `).bind(auth.userId, auth.userId, auth.userId).all();

  const dashboard = {
    groceries: [] as any[],
    appointments: [] as any[],
    tasks: [] as any[],
  };

  for (const row of result.results as any[]) {
    if (row.type === 'grocery') {
      dashboard.groceries.push({
        id: row.id,
        item: row.item,
        quantity: row.quantity,
        category: row.category,
        purchased: row.purchased,
        created_at: row.created_at,
      });
    } else if (row.type === 'appointment') {
      dashboard.appointments.push({
        id: row.id,
        title: row.title,
        description: row.description,
        start_time: row.start_time,
        end_time: row.end_time,
        location: row.location,
      });
    } else if (row.type === 'task') {
      dashboard.tasks.push({
        id: row.id,
        title: row.title,
        description: row.description,
        priority: row.priority,
        due_date: row.due_date,
        completed: row.completed,
      });
    }
  }

  return json({ dashboard });
});

// ========== GROCERY ENDPOINTS ==========

// Add grocery item
router.post('/api/grocery', async (req: Request, env: Env) => {
  const auth = await requireAuth(req, env);
  if (!auth) return error(401, 'Unauthorized');

  const { item, quantity, category } = await req.json() as any;

  if (!item?.trim()) {
    return error(400, 'Item is required');
  }

  const result = await env.home_helper.prepare(
    'INSERT INTO grocery (user_id, item, quantity, category) VALUES (?, ?, ?, ?)'
  ).bind(auth.userId, item.trim(), quantity || '', category || 'General').run();

  return json({ success: true, id: result.meta.last_row_id }, { status: 201 });
});

// Get grocery items
router.get('/api/grocery', async (req: Request, env: Env) => {
  const auth = await requireAuth(req, env);
  if (!auth) return error(401, 'Unauthorized');

  const result = await env.home_helper.prepare(
    'SELECT id, item, quantity, category, purchased, created_at FROM grocery WHERE user_id = ? ORDER BY purchased, id DESC'
  ).bind(auth.userId).all();

  return json({ items: result.results });
});

// Toggle grocery purchased
router.patch('/api/grocery/:id/toggle', async (req: Request, env: Env) => {
  const auth = await requireAuth(req, env);
  if (!auth) return error(401, 'Unauthorized');

  const { id } = (req as any).params as any;

  await env.home_helper.prepare(
    'UPDATE grocery SET purchased = 1 - purchased WHERE id = ? AND user_id = ?'
  ).bind(id, auth.userId).run();

  return json({ success: true });
});

// Delete grocery item
router.delete('/api/grocery/:id', async (req: Request, env: Env) => {
  const auth = await requireAuth(req, env);
  if (!auth) return error(401, 'Unauthorized');

  const { id } = (req as any).params as any;

  await env.home_helper.prepare(
    'DELETE FROM grocery WHERE id = ? AND user_id = ?'
  ).bind(id, auth.userId).run();

  return json({ success: true });
});

// ========== APPOINTMENTS ENDPOINTS ==========

// Add appointment
router.post('/api/appointments', async (req: Request, env: Env) => {
  const auth = await requireAuth(req, env);
  if (!auth) return error(401, 'Unauthorized');

  const { title, description, start_time, end_time, location } = await req.json() as any;

  if (!title?.trim() || !start_time) {
    return error(400, 'Title and start_time are required');
  }

  const result = await env.home_helper.prepare(
    'INSERT INTO appointments (user_id, title, description, start_time, end_time, location) VALUES (?, ?, ?, ?, ?, ?)'
  ).bind(auth.userId, title.trim(), description || '', start_time, end_time || '', location || '').run();

  return json({ success: true, id: result.meta.last_row_id }, { status: 201 });
});

// Get appointments
router.get('/api/appointments', async (req: Request, env: Env) => {
  const auth = await requireAuth(req, env);
  if (!auth) return error(401, 'Unauthorized');

  const result = await env.home_helper.prepare(
    'SELECT id, title, description, start_time, end_time, location FROM appointments WHERE user_id = ? ORDER BY start_time'
  ).bind(auth.userId).all();

  return json({ appointments: result.results });
});

// Delete appointment
router.delete('/api/appointments/:id', async (req: Request, env: Env) => {
  const auth = await requireAuth(req, env);
  if (!auth) return error(401, 'Unauthorized');

  const { id } = (req as any).params as any;

  await env.home_helper.prepare(
    'DELETE FROM appointments WHERE id = ? AND user_id = ?'
  ).bind(id, auth.userId).run();

  return json({ success: true });
});

// ========== TASKS ENDPOINTS ==========

// Add task
router.post('/api/tasks', async (req: Request, env: Env) => {
  const auth = await requireAuth(req, env);
  if (!auth) return error(401, 'Unauthorized');

  const { title, description, priority, due_date } = await req.json() as any;

  if (!title?.trim()) {
    return error(400, 'Title is required');
  }

  const result = await env.home_helper.prepare(
    'INSERT INTO tasks (user_id, title, description, priority, due_date) VALUES (?, ?, ?, ?, ?)'
  ).bind(auth.userId, title.trim(), description || '', priority || 'Medium', due_date || '').run();

  return json({ success: true, id: result.meta.last_row_id }, { status: 201 });
});

// Get tasks
router.get('/api/tasks', async (req: Request, env: Env) => {
  const auth = await requireAuth(req, env);
  if (!auth) return error(401, 'Unauthorized');

  const result = await env.home_helper.prepare(
    'SELECT id, title, description, priority, due_date, completed FROM tasks WHERE user_id = ? ORDER BY completed, id DESC'
  ).bind(auth.userId).all();

  return json({ tasks: result.results });
});

// Toggle task completed
router.patch('/api/tasks/:id/toggle', async (req: Request, env: Env) => {
  const auth = await requireAuth(req, env);
  if (!auth) return error(401, 'Unauthorized');

  const { id } = (req as any).params as any;

  await env.home_helper.prepare(
    'UPDATE tasks SET completed = 1 - completed WHERE id = ? AND user_id = ?'
  ).bind(id, auth.userId).run();

  return json({ success: true });
});

// Delete task
router.delete('/api/tasks/:id', async (req: Request, env: Env) => {
  const auth = await requireAuth(req, env);
  if (!auth) return error(401, 'Unauthorized');

  const { id } = (req as any).params as any;

  await env.home_helper.prepare(
    'DELETE FROM tasks WHERE id = ? AND user_id = ?'
  ).bind(id, auth.userId).run();

  return json({ success: true });
});

// Health check
router.get('/api/health', () => json({ status: 'ok' }));

// Root endpoint
router.get('/', () =>
  json({
    name: 'Home Helper API',
    status: 'ok',
    health: '/api/health',
  }),
);

router.options('*', () =>
  new Response(null, { status: 204, headers: corsHeaders }),
);

// 404 handler
router.all('*', () => error(404, 'Not Found'));

export default {
  fetch: (req: Request, env: Env, ctx: ExecutionContext) =>
    router.handle(req, env, ctx),
};
