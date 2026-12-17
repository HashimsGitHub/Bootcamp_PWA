// One-time setup for your own Cloudflare account. Run with: npm run setup
// Safe to run again: it reuses the database and secret if they already exist.
import { randomBytes } from 'node:crypto';
import { DB_PLACEHOLDER, fail, getTomlValue, hasDatabase, run, setTomlValue, syncWorkerName, wrangler } from './lib.mjs';
import { deploy } from './deploy.mjs';

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

const workerName = syncWorkerName();
const databaseName = getTomlValue('database_name');
console.log(`\n🏠 Setting up "${workerName}" on your Cloudflare account\n`);

// 1. Log in (opens your browser the first time). With CLOUDFLARE_API_TOKEN set (e.g. GitHub Actions) no login is needed.
if (process.env.CLOUDFLARE_API_TOKEN) {
  console.log('🔐 Using CLOUDFLARE_API_TOKEN');
} else {
  const whoami = await wrangler(['whoami'], { quiet: true, allowFailure: true });
  if (/not authenticated|not logged in/i.test(whoami.output) || whoami.status !== 0) {
    console.log('🔐 Logging in to Cloudflare - a browser window will open...');
    await wrangler(['login'], { interactive: true });
  } else {
    console.log('🔐 Already logged in to Cloudflare');
  }
}

// 2. Create the D1 database (or reuse one with the same name)
if (hasDatabase()) {
  console.log(`🗄️  Using database from wrangler.toml (${getTomlValue('database_id')})`);
} else {
  const list = await wrangler(['d1', 'list', '--json'], { quiet: true, allowFailure: true });
  let existing;
  try {
    existing = JSON.parse(list.output.slice(list.output.indexOf('[')))?.find((db) => db.name === databaseName);
  } catch {
    existing = undefined;
  }

  let databaseId = existing?.uuid ?? existing?.id;
  if (databaseId) {
    console.log(`🗄️  Found existing database "${databaseName}"`);
  } else {
    console.log(`🗄️  Creating database "${databaseName}"...`);
    const created = await wrangler(['d1', 'create', databaseName], { quiet: true });
    databaseId = created.output.match(UUID)?.[0];
    if (!databaseId) fail(`Could not read the new database id from wrangler:\n${created.output}`);
  }
  setTomlValue('database_id', databaseId);
  console.log(`   Saved database_id to wrangler.toml`);
}

// 3. Build, migrate and deploy
const url = await deploy();

// 4. Create the secret used to sign login tokens (once)
const secrets = await wrangler(['secret', 'list', '--format', 'json'], { quiet: true, allowFailure: true });
if (!secrets.output.includes('"AUTH_SECRET"')) {
  console.log('\n🔑 Creating AUTH_SECRET...');
  await wrangler(['secret', 'put', 'AUTH_SECRET'], { input: `${randomBytes(32).toString('hex')}\n`, quiet: true });
  console.log('   Done');
}

console.log(`\n🎉 All set! Your app is live${url ? ` at:\n\n   ${url}\n` : '.'}
Open it on your phone, then use "Add to Home Screen" to install it.
After this, use \`npm run deploy\` whenever you make changes.\n`);
