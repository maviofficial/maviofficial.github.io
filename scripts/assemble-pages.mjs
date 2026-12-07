import { cp, mkdir, readdir, readFile, rm } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const source = resolve(root, 'site');
const dist = resolve(root, 'dist');
const manifest = JSON.parse(await readFile(resolve(root, 'scripts', 'runtime-allowlist.json'), 'utf8'));
const expected = new Set(manifest.files);
const actual = new Set();

async function list(folder, prefix = '') {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const relative = `${prefix}${entry.name}`;
    if (entry.isDirectory()) await list(resolve(folder, entry.name), `${relative}/`);
    else actual.add(relative);
  }
}
await list(source);
const extras = [...actual].filter(file => !expected.has(file)).sort();
const missing = [...expected].filter(file => !actual.has(file)).sort();
if (extras.length || missing.length) throw new Error(`Runtime allowlist mismatch. extras=${JSON.stringify(extras)} missing=${JSON.stringify(missing)}`);

await rm(dist, { recursive: true, force: true });
for (const relative of [...expected].sort()) {
  const destination = resolve(dist, relative);
  await mkdir(dirname(destination), { recursive: true });
  await cp(resolve(source, relative), destination);
}
const forbidden = ['server.py', 'server.mjs', 'wsl-proxy.mjs', 'start-website.ps1', 'start-website.sh', '.env', 'node_modules'];
const generated = new Set();
async function listDist(folder, prefix = '') {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const relative = `${prefix}${entry.name}`;
    if (entry.isDirectory()) await listDist(resolve(folder, entry.name), `${relative}/`);
    else generated.add(relative);
  }
}
await listDist(dist);
const forbiddenFound = [...generated].filter(file => forbidden.some(item => file === item || file.includes(`/${item}`)));
if (forbiddenFound.length) throw new Error(`Forbidden runtime files found: ${forbiddenFound.join(', ')}`);
console.log(`Static GitHub Pages artifact ready: ${generated.size} files`);
