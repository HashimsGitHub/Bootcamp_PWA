// Local development: Worker + local D1 database on :8787, and the Vite UI with hot reload on :3000.
// Run with: npm run dev   then open http://localhost:3000
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, ensureDir, run, wrangler } from './lib.mjs';

// wrangler needs the assets folder to exist, even though the UI is served by Vite in dev
ensureDir(join(ROOT, 'dist'));

// Local-only secret for signing login tokens
const devVars = join(ROOT, '.dev.vars');
if (!existsSync(devVars)) {
  writeFileSync(devVars, `AUTH_SECRET=${randomBytes(32).toString('hex')}\n`);
  console.log('🔑 Created .dev.vars with a local AUTH_SECRET');
}

await wrangler(['d1', 'migrations', 'apply', 'DB', '--local']);

const shell = process.platform === 'win32';
// On macOS/Linux each server gets its own process group so Ctrl+C stops everything it started
const start = (command, args) =>
  spawn(command, args, { cwd: ROOT, stdio: 'inherit', shell, detached: !shell });
const children = [
  start('npx', ['wrangler', 'dev', '--port', '8787']),
  start('npm', ['run', 'dev', '-w', 'frontend']),
];

let stopping = false;
const stop = () => {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    try {
      process.kill(shell ? child.pid : -child.pid);
    } catch {
      child.kill();
    }
  }
  setTimeout(() => process.exit(0), 500);
};
children.forEach((child) => child.on('exit', stop));
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
