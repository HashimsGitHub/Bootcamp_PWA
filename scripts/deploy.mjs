// Builds the app and deploys it to your Cloudflare account. Run with: npm run deploy
import { pathToFileURL } from 'node:url';
import { DB_PLACEHOLDER, fail, hasDatabase, run, syncWorkerName, wrangler } from './lib.mjs';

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
  const { output } = await wrangler(['deploy']);
  return output.match(/https:\/\/[^\s]+\.workers\.dev/)?.[0];
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const url = await deploy();
  console.log(`\n✅ Deployed${url ? `: ${url}` : ''}\n`);
}
