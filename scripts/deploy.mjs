// Builds the app and deploys it to your Cloudflare account. Run with: npm run deploy
import { pathToFileURL } from 'node:url';
import { DB_PLACEHOLDER, fail, hasDatabase, run, syncWorkerName, wrangler } from './lib.mjs';

const WORKERS_DEV_URL = /https:\/\/[^\s]+\.workers\.dev/;

// Deploys the Worker. A brand-new Cloudflare account has no workers.dev address yet; wrangler can only
// create one by asking the student to pick a name, so in that case we run it interactively once.
const deployWorker = async () => {
  let result = await wrangler(['deploy'], { allowFailure: true });

  if (result.status !== 0 && /register a workers\.dev subdomain/i.test(result.output)) {
    if (!process.stdin.isTTY) {
      fail(
        'Your Cloudflare account has no workers.dev address yet. Open https://dash.cloudflare.com, go to Workers & Pages, ' +
          'choose your free subdomain when asked, then run this again.'
      );
    }
    console.log('\n🌐 First deploy on this account: Cloudflare needs a free workers.dev address for you.');
    console.log('   When asked, type a short name (for example your first name) and press Enter.\n');
    await wrangler(['deploy'], { interactive: true });
    result = await wrangler(['deploy'], { quiet: true });
  }

  if (result.status !== 0) fail('The deploy failed. Read the messages above for the reason.');
  return result.output.match(WORKERS_DEV_URL)?.[0];
};

export const deploy = async () => {
  syncWorkerName();
  if (!hasDatabase()) {
    fail(`wrangler.toml still has database_id = "${DB_PLACEHOLDER}". Run \`npm run setup\` first.`);
  }

  console.log('\n🔨 Building the app...');
  await run('npm', ['run', 'build']);

  console.log('\n🗄️  Applying database migrations...');
  await wrangler(['d1', 'migrations', 'apply', 'DB', '--remote']);

  console.log('\n🚀 Deploying to Cloudflare...');
  return deployWorker();
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const url = await deploy();
  console.log(`\n✅ Deployed${url ? `: ${url}` : ''}\n`);
}
