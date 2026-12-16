// API test: exercises registration, login and every create/read/update/delete endpoint.
// It creates temporary users and deletes them again when it finishes.
// Usage: npm run smoke                      (tests http://localhost:8787 - run `npm run dev` first)
//        npm run smoke -- https://your-app.workers.dev
const base = (process.argv[2] ?? 'http://localhost:8787').replace(/\/$/, '');
const stamp = Date.now();
let failures = 0;

const call = async (method, path, { body, token, raw } = {}) => {
  const response = await fetch(base + path, {
    method,
    headers: { ...(raw === undefined ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: raw ?? (body === undefined ? undefined : JSON.stringify(body)),
  });
  return { status: response.status, data: await response.json().catch(() => ({})) };
};

const check = (name, condition, detail) => {
  console.log(`${condition ? '✅' : '❌'} ${name}${condition ? '' : `  → ${JSON.stringify(detail)}`}`);
  if (!condition) failures++;
};

const section = (title) => console.log(`\n${title}`);

section('Health');
let r = await call('GET', '/api/health');
check('health endpoint', r.status === 200 && r.data.status === 'ok', r);
r = await call('GET', '/api/does-not-exist');
check('unknown API route returns 404 JSON', r.status === 404 && r.data.error, r);

section('Registration');
const alice = { username: `alice_${stamp}`, pin: '1234' };
r = await call('POST', '/api/auth/register', { body: alice });
check('register a new user', r.status === 201 && r.data.token && r.data.user?.username === alice.username, r);
const aliceToken = r.data.token;
check('PIN is never returned', !('pin' in (r.data.user ?? {})) && !('pin_hash' in (r.data.user ?? {})), r);

r = await call('POST', '/api/auth/register', { body: alice });
check('duplicate username rejected (409)', r.status === 409, r);
r = await call('POST', '/api/auth/register', { body: { username: alice.username.toUpperCase(), pin: '1234' } });
check('usernames are case-insensitive (409)', r.status === 409, r);
r = await call('POST', '/api/auth/register', { body: { username: 'ab', pin: '1234' } });
check('too-short username rejected (400)', r.status === 400, r);
r = await call('POST', '/api/auth/register', { body: { username: 'has space', pin: '1234' } });
check('username with spaces rejected (400)', r.status === 400, r);
r = await call('POST', '/api/auth/register', { body: { username: `x_${stamp}`, pin: '12' } });
check('short PIN rejected (400)', r.status === 400, r);
r = await call('POST', '/api/auth/register', { body: { username: `x_${stamp}`, pin: 'abcd' } });
check('non-numeric PIN rejected (400)', r.status === 400, r);
r = await call('POST', '/api/auth/register', { raw: 'not json' });
check('invalid JSON rejected (400)', r.status === 400, r);

section('Login');
r = await call('POST', '/api/auth/login', { body: alice });
check('login with correct PIN', r.status === 200 && r.data.token, r);
r = await call('POST', '/api/auth/login', { body: { username: alice.username.toUpperCase(), pin: '1234' } });
check('login ignores username case', r.status === 200, r);
r = await call('POST', '/api/auth/login', { body: { username: alice.username, pin: '0000' } });
check('wrong PIN rejected (401)', r.status === 401 && r.data.error, r);
r = await call('POST', '/api/auth/login', { body: { username: `nobody_${stamp}`, pin: '1234' } });
check('unknown user rejected (401)', r.status === 401, r);
r = await call('POST', '/api/auth/login', { body: { username: alice.username } });
check('missing PIN rejected (400)', r.status === 400, r);

section('Token security');
r = await call('GET', '/api/grocery');
check('request without a token rejected (401)', r.status === 401, r);
r = await call('GET', '/api/grocery', { token: Buffer.from(JSON.stringify([1])).toString('base64') });
check('forged token rejected (401)', r.status === 401, r);
r = await call('GET', '/api/grocery', { token: `${aliceToken.slice(0, -4)}AAAA` });
check('tampered token rejected (401)', r.status === 401, r);

section('Grocery: create, read, update, delete');
r = await call('POST', '/api/grocery', { token: aliceToken, body: { item: 'Oat milk', quantity: '2', category: 'Dairy' } });
check('create item', r.status === 201 && r.data.id, r);
const groceryId = r.data.id;
r = await call('POST', '/api/grocery', { token: aliceToken, body: { item: '   ' } });
check('empty item rejected (400)', r.status === 400, r);
r = await call('GET', '/api/grocery', { token: aliceToken });
check('list shows the item, not purchased', r.data.items?.length === 1 && r.data.items[0].item === 'Oat milk' && r.data.items[0].purchased === 0 && r.data.items[0].category === 'Dairy', r);
r = await call('PATCH', `/api/grocery/${groceryId}/toggle`, { token: aliceToken });
check('toggle purchased', r.status === 200, r);
r = await call('GET', '/api/grocery', { token: aliceToken });
check('item is now purchased', r.data.items[0].purchased === 1, r);

section('Appointments: create, read, delete');
r = await call('POST', '/api/appointments', { token: aliceToken, body: { title: 'Dentist', start_time: '2030-01-01T10:00', location: 'Clinic', description: 'Check-up' } });
check('create appointment', r.status === 201 && r.data.id, r);
const appointmentId = r.data.id;
r = await call('POST', '/api/appointments', { token: aliceToken, body: { title: 'No date' } });
check('appointment without start time rejected (400)', r.status === 400, r);
r = await call('GET', '/api/appointments', { token: aliceToken });
check('list shows the appointment', r.data.appointments?.length === 1 && r.data.appointments[0].location === 'Clinic', r);

section('Tasks: create, read, update, delete');
r = await call('POST', '/api/tasks', { token: aliceToken, body: { title: 'Pay bills', priority: 'High', due_date: '2030-01-02', description: 'Electricity' } });
check('create task', r.status === 201 && r.data.id, r);
const taskId = r.data.id;
r = await call('POST', '/api/tasks', { token: aliceToken, body: { title: 'Odd priority', priority: 'Urgent!!' } });
check('unknown priority falls back to Medium', r.status === 201, r);
const oddTaskId = r.data.id;
r = await call('GET', '/api/tasks', { token: aliceToken });
check('list shows both tasks', r.data.tasks?.length === 2 && r.data.tasks.some((t) => t.priority === 'High') && r.data.tasks.some((t) => t.priority === 'Medium'), r);
r = await call('PATCH', `/api/tasks/${taskId}/toggle`, { token: aliceToken });
check('toggle task complete', r.status === 200, r);
r = await call('GET', '/api/tasks', { token: aliceToken });
check('task is now completed', r.data.tasks.find((t) => t.id === taskId)?.completed === 1, r);

section('Dashboard');
r = await call('GET', '/api/dashboard', { token: aliceToken });
check('counts match the data', r.data.dashboard?.groceryToBuy === 0 && r.data.dashboard?.appointments === 1 && r.data.dashboard?.tasksPending === 1, r);

section('Users cannot see or change each other’s data');
const bob = { username: `bob_${stamp}`, pin: '5678' };
r = await call('POST', '/api/auth/register', { body: bob });
const bobToken = r.data.token;
check('second user registered', r.status === 201 && bobToken, r);
r = await call('GET', '/api/grocery', { token: bobToken });
check("Bob's grocery list is empty", r.data.items?.length === 0, r);
await call('DELETE', `/api/grocery/${groceryId}`, { token: bobToken });
await call('DELETE', `/api/appointments/${appointmentId}`, { token: bobToken });
await call('DELETE', `/api/tasks/${taskId}`, { token: bobToken });
await call('PATCH', `/api/tasks/${taskId}/toggle`, { token: bobToken });
r = await call('GET', '/api/dashboard', { token: aliceToken });
check("Bob's delete/toggle attempts changed nothing", r.data.dashboard?.appointments === 1 && r.data.dashboard?.tasksPending === 1, r);
r = await call('GET', '/api/grocery', { token: aliceToken });
check("Alice's item is still there", r.data.items?.length === 1, r);

section('Delete');
check('delete grocery item', (await call('DELETE', `/api/grocery/${groceryId}`, { token: aliceToken })).status === 200);
check('delete appointment', (await call('DELETE', `/api/appointments/${appointmentId}`, { token: aliceToken })).status === 200);
check('delete tasks', (await call('DELETE', `/api/tasks/${taskId}`, { token: aliceToken })).status === 200 && (await call('DELETE', `/api/tasks/${oddTaskId}`, { token: aliceToken })).status === 200);
r = await call('GET', '/api/dashboard', { token: aliceToken });
check('everything is gone', r.data.dashboard?.groceryToBuy === 0 && r.data.dashboard?.appointments === 0 && r.data.dashboard?.tasksPending === 0, r);

section('Lockout after repeated wrong PINs');
const statuses = [];
for (let i = 0; i < 6; i++) statuses.push((await call('POST', '/api/auth/login', { body: { username: bob.username, pin: '0000' } })).status);
check('5 wrong PINs then locked (429)', statuses.slice(0, 5).every((s) => s === 401) && statuses[5] === 429, statuses);
r = await call('POST', '/api/auth/login', { body: bob });
check('correct PIN is also refused while locked (429)', r.status === 429, r);

section('Clean up');
check('delete account (Alice)', (await call('DELETE', '/api/account', { token: aliceToken })).status === 200);
check('delete account (Bob)', (await call('DELETE', '/api/account', { token: bobToken })).status === 200);
r = await call('POST', '/api/auth/login', { body: alice });
check('deleted account can no longer log in', r.status === 401, r);

console.log(failures ? `\n❌ ${failures} check(s) failed` : '\n🎉 All checks passed');
process.exit(failures ? 1 : 0);
