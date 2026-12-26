import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { testEnv } from './testEnv.js';

// Applies migrations to the TEST database before the suite starts.
// Explicit env: the Prisma CLI must never fall back to the development DATABASE_URL from .env.
export default function setup() {
  const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  execSync('npx prisma migrate deploy', {
    cwd: serverRoot,
    stdio: 'inherit',
    env: { ...process.env, ...testEnv },
  });
}
