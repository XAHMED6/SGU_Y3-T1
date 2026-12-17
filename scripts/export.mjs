// Static export helper (cross-platform: works on Windows/macOS/Linux).
//   node scripts/export.mjs            -> out/ for domain root (Netlify, Vercel, ...)
//   node scripts/export.mjs /repo-name -> out/ for GitHub Pages project site /repo-name/
import { spawnSync } from 'node:child_process';

const basePath = process.argv[2] || '';
const env = { ...process.env, STATIC_EXPORT: '1' };
if (basePath) env.BASE_PATH = basePath;

const result = spawnSync('npx', ['next', 'build'], {
  stdio: 'inherit',
  env,
  shell: process.platform === 'win32',
});
process.exit(result.status ?? 1);
