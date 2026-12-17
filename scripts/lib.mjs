import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const WRANGLER_TOML = join(ROOT, 'wrangler.toml');
export const DB_PLACEHOLDER = 'REPLACE_WITH_YOUR_D1_DATABASE_ID';

export const readConfig = () => JSON.parse(readFileSync(join(ROOT, 'app.config.json'), 'utf-8'));

export const fail = (message) => {
  console.error(`\n❌ ${message}\n`);
  process.exit(1);
};

// Run a command from the repo root, streaming its output live and capturing it for parsing.
// Pass `interactive: true` for commands that need the keyboard (e.g. `wrangler login`).
export const run = (command, args, { input, quiet = false, allowFailure = false, interactive = false } = {}) =>
  new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: ROOT,
      shell: process.platform === 'win32',
      stdio: interactive ? 'inherit' : ['pipe', 'pipe', 'pipe'],
      // CI makes wrangler answer its own yes/no prompts; interactive commands must be able to ask the student
      env: interactive ? process.env : { ...process.env, CI: process.env.CI ?? '1' },
    });
    let output = '';
    const collect = (chunk) => {
      output += chunk;
      if (!quiet) process.stdout.write(chunk);
    };
    child.stdout?.on('data', collect);
    child.stderr?.on('data', collect);
    child.stdin?.end(input ?? '');
    child.on('close', (status) => {
      if (status !== 0 && !allowFailure) fail(`Command failed: ${command} ${args.join(' ')}`);
      resolve({ status, output });
    });
  });

export const wrangler = (args, options) => run('npx', ['wrangler', ...args], options);

const readToml = () => readFileSync(WRANGLER_TOML, 'utf-8');

export const getTomlValue = (key) => readToml().match(new RegExp(`^${key}\\s*=\\s*"([^"]*)"`, 'm'))?.[1];

export const setTomlValue = (key, value) => {
  const toml = readToml();
  const pattern = new RegExp(`^(${key}\\s*=\\s*)"[^"]*"`, 'm');
  if (!pattern.test(toml)) fail(`Could not find \`${key}\` in wrangler.toml`);
  writeFileSync(WRANGLER_TOML, toml.replace(pattern, `$1"${value}"`));
};

// Make wrangler.toml match the worker name in app.config.json. The database name stays fixed
// (database names only need to be unique within one Cloudflare account).
export const syncWorkerName = () => {
  const { workerName } = readConfig();
  if (!/^[a-z0-9][a-z0-9-]{0,53}$/.test(workerName ?? '')) {
    fail('"workerName" in app.config.json must use only lowercase letters, numbers and dashes (e.g. "my-home-helper").');
  }
  setTomlValue('name', workerName);
  return workerName;
};

export const hasDatabase = () => {
  const id = getTomlValue('database_id');
  return Boolean(id) && id !== DB_PLACEHOLDER;
};

export const ensureDir = (path) => mkdirSync(path, { recursive: true });
