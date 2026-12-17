// Static export helper (cross-platform: works on Windows/macOS/Linux).
//   node scripts/export.mjs            -> out/ for domain root (Netlify, Vercel, ...)
//   node scripts/export.mjs /repo-name -> out/ for GitHub Pages project site /repo-name/
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Fonts are stored base64 in the repo (binary-safe snapshot pushes);
// decode any missing .woff2 before building.
const fontsDir = join(process.cwd(), 'public', 'fonts');
if (existsSync(fontsDir)) {
  for (const name of readdirSync(fontsDir)) {
    if (!name.endsWith('.woff2.b64')) continue;
    const target = join(fontsDir, name.slice(0, -4));
    if (!existsSync(target)) {
      writeFileSync(target, Buffer.from(readFileSync(join(fontsDir, name), 'utf8').trim(), 'base64'));
    }
  }
}

const basePath = process.argv[2] || '';
const env = { ...process.env, STATIC_EXPORT: '1' };
if (basePath) env.BASE_PATH = basePath;

const result = spawnSync('npx', ['next', 'build'], {
  stdio: 'inherit',
  env,
  shell: process.platform === 'win32',
});
process.exit(result.status ?? 1);
