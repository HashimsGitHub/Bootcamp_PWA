// Quick API check: registers a temporary user, exercises every endpoint, then deletes the account.
// Usage: npm run smoke                      (tests http://localhost:8787 - run `npm run dev` first)
//        npm run smoke -- https://your-app.workers.dev
const base = (process.argv[2] ?? 'http://localhost:8787').replace(/\/$/, '');
const username = `smoke_${Date.now()}`;
let token = '';
let failures = 0;

const call = async (method, path, body, auth = true) => {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(auth && token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, data: await response.json().catch(() => ({})) };
};

const check = (name, condition, detail = '') => {
  console.log(`${condition ? '✅' : '❌'} ${name}${condition ? '' : ` ${detail}`}`);
  if (!condition) failures++;
};

let r = await call('GET', '/api/health');
check('health', r.status === 200 && r.data.status === 'ok');

r = await call('POST', '/api/auth/register', { username, pin: '1234' }, false);
check('register', r.status === 201 && r.data.token, JSON.stringify(r));
token = r.data.token ?? '';

r = await call('POST', '/api/auth/register', { username, pin: '1234' }, false);
check('duplicate username rejected', r.status === 409);

r = await call('POST', '/api/auth/login', { username, pin: '0000' }, false);
check('wrong PIN rejected', r.status === 401);

r = await call('POST', '/api/auth/login', { username, pin: '1234' }, false);
check('login', r.status === 200 && r.data.token);

const forged = await fetch(`${base}/api/grocery`, { headers: { Authorization: `Bearer ${btoa(JSON.stringify([1]))}` } });
check('forged token rejected', forged.status === 401);
check('no token rejected', (await call('GET', '/api/grocery', undefined, false)).status === 401);

r = await call('POST', '/api/grocery', { item: 'Oat milk', quantity: '2', category: 'Dairy' });
check('grocery create', r.status === 201);
const groceryId = r.data.id;
r = await call('PATCH', `/api/grocery/${groceryId}/toggle`);
check('grocery toggle', r.status === 200);
r = await call('GET', '/api/grocery');
check('grocery list', r.data.items?.length === 1 && r.data.items[0].purchased === 1);

r = await call('POST', '/api/appointments', { title: 'Dentist', start_time: '2030-01-01T10:00', location: 'Clinic' });
check('appointment create', r.status === 201);
r = await call('GET', '/api/appointments');
check('appointment list', r.data.appointments?.length === 1);

r = await call('POST', '/api/tasks', { title: 'Pay bills', priority: 'High', due_date: '2030-01-02' });
check('task create', r.status === 201);
r = await call('GET', '/api/tasks');
check('task list', r.data.tasks?.length === 1 && r.data.tasks[0].priority === 'High');

r = await call('GET', '/api/dashboard');
check(
  'dashboard counts',
  r.data.dashboard?.groceryToBuy === 0 && r.data.dashboard?.appointments === 1 && r.data.dashboard?.tasksPending === 1,
  JSON.stringify(r.data)
);

check('grocery delete', (await call('DELETE', `/api/grocery/${groceryId}`)).status === 200);

r = await call('DELETE', '/api/account');
check('account deleted (cleanup)', r.status === 200);
check('token no longer has data', (await call('GET', '/api/tasks')).data.tasks?.length === 0);

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
