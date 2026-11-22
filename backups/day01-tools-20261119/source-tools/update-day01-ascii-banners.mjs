import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bannerMarkup } from './ascii-banner.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const dayRoot = resolve(root, 'WRITEUP', 'day_01');
const bannerPattern = /<pre class="banniere[^\"]*"[^>]*aria-label="([^"]+)"[^>]*>[\s\S]*?<\/pre>/i;

function replaceBanner(html) {
  const match = html.match(bannerPattern);
  if (!match) return html;
  const withBanner = html.replace(bannerPattern, bannerMarkup(match[1]));
  return withBanner.includes('.banniere.ascii-compact{')
    ? withBanner
    : withBanner.replace(/(\.banniere\{[^}]+\})/, '$1.banniere.ascii-compact{font-size:clamp(5px,1.05vw,11px);line-height:1.08}');
}

for (const folder of await readdir(dayRoot, { withFileTypes: true })) {
  if (!folder.isDirectory()) continue;
  const folderPath = resolve(dayRoot, folder.name);
  for (const file of await readdir(folderPath)) {
    if (!/^writeup[^/]*\.html$/i.test(file)) continue;
    const filePath = resolve(folderPath, file);
    const source = await readFile(filePath, 'utf8');
    await writeFile(filePath, replaceBanner(source), 'utf8');
  }
}

const localesPath = resolve(dayRoot, 'locales.json');
const locales = JSON.parse(await readFile(localesPath, 'utf8'));
for (const challenge of Object.values(locales)) {
  for (const language of Object.values(challenge)) {
    if (language?.header) language.header = replaceBanner(language.header);
  }
}
await writeFile(localesPath, `${JSON.stringify(locales, null, 2)}\n`, 'utf8');
console.log('ASCII banners applied to Day 01 source HTML and FR/EN/PT locale headers.');
