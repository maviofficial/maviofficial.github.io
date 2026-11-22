import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const websiteRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const workspaceRoot = resolve(websiteRoot, '..');
const sourceRoot = resolve(workspaceRoot, 'WRITEUP');
const outputPath = resolve(websiteRoot, 'huntress-2026', 'writeups', 'writeup-tree.json');
const contentOutputPath = resolve(websiteRoot, 'huntress-2026', 'writeups', 'writeup-content.json');
const writeupContent = {};
const day01LocalesPath = resolve(sourceRoot, 'day_01', 'locales.json');
let day01Locales = {};
try {
  day01Locales = JSON.parse(await readFile(day01LocalesPath, 'utf8'));
} catch {}

const promptSlug = value => String(value || 'writeup').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'writeup';
const kaliPrompt = challenge => `<span class="invite" style="display:block;line-height:1.3;white-space:nowrap;overflow-x:auto"><span style="color:#b8c8be">┌──(</span><span style="color:#a8f078">root</span><span style="color:#7fdcff">㉿</span><span style="color:#a8f078">vi</span><span style="color:#b8c8be">)-[</span><span style="color:#7fdcff">~/huntress_2026/writeups/</span><span style="color:#b8c8be">]</span> <span style="color:#ffb000">└─#</span> <span style="color:#f1f4ef">./read-writeup</span> <span style="color:#a8f078">${challenge}</span> <span style="color:#7fdcff">--mode</span> <span class="writeup-command-mode" style="color:#ffb000;font-weight:600">expert</span></span>`;

const laneFromFolder = name => {
  if (name === 'read_the_rules' || name === 'welcome_robots') return 'welcome';
  const match = name.match(/^(.+?)_day_\d+(?:_|$)/i);
  if (!match) return null;
  return match[1].replaceAll('_', '-').toLowerCase();
};

const dayFromFolder = name => {
  const match = String(name).match(/^day_(\d+)$/i);
  return match ? Number(match[1]) : null;
};

async function scanDirectory(folder, relativePath = '') {
  const entries = await readdir(folder, { withFileTypes: true });
  const directories = [];
  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
    const entryPath = relativePath ? `${relativePath}/${entry.name}` : entry.name;
    const absolutePath = resolve(folder, entry.name);
    if (entry.isDirectory()) {
      // Les outils locaux rangés à côté des sources ne sont pas des défis.
      if (entry.name === '_tools') continue;
      directories.push(await scanDirectory(absolutePath, entryPath));
      continue;
    }
    if (entry.isFile()) {
      const details = await stat(absolutePath);
      files.push({ name: entry.name, path: entryPath, bytes: details.size });
    }
  }
  const fileCount = files.length + directories.reduce((sum, child) => sum + child.fileCount, 0);
  const node = {
    name: relativePath ? relativePath.split('/').at(-1) : 'WRITEUP',
    path: relativePath,
    type: 'directory',
    directories,
    files,
    fileCount,
    hasContent: fileCount > 0,
  };
  const writeupFile = files.find(file => /^writeup[^/]*\.html$/i.test(file.name));
  if (writeupFile && relativePath.split('/').length === 2) {
    node.writeup = {
      source: writeupFile.path,
      url: `./${relativePath}/`,
    };
    const routeDirectory = resolve(websiteRoot, 'huntress-2026', 'writeups', relativePath);
    await mkdir(routeDirectory, { recursive: true });
    // Les fiches Day 01 présentes dans le site de développement sont les
    // fichiers HTML de référence : un ajustement manuel ne doit pas être
    // écrasé par une copie de génération lors d’un simple rebuild.
    let sourceHtml;
    try {
      sourceHtml = relativePath.startsWith('day_01/')
        ? await readFile(resolve(routeDirectory, 'index.html'), 'utf8')
        : await readFile(resolve(sourceRoot, writeupFile.path), 'utf8');
    } catch {
      sourceHtml = await readFile(resolve(sourceRoot, writeupFile.path), 'utf8');
    }
    const style = sourceHtml.match(/<style>([\s\S]*?)<\/style>/i)?.[1] || '';
    const header = sourceHtml.match(/<div class="tete">([\s\S]*?)<\/div>\s*<\/header>/i)?.[1]?.trim() || '';
    let personalNotes = '';
    try {
      personalNotes = (await readFile(resolve(sourceRoot, relativePath, 'source', 'notes_personnelles.fragment.html'), 'utf8')).trim();
    } catch {}
    const modes = {};
    const modePattern = /<section\s+class="mode(?:\s+on)?"\s+data-mode="([^"]+)"[^>]*>([\s\S]*?)<\/section>/gi;
    for (const match of sourceHtml.matchAll(modePattern)) modes[match[1]] = match[2].trim();
    if (Object.keys(modes).length) {
      const localized = Object.fromEntries(Object.entries(day01Locales[relativePath] || {}).map(([locale, value]) => [locale, {
        ...value,
        modes: value?.modes ? { notes: value.modes.notes || '', expert: value.modes.expert || '' } : value?.modes,
      }]));
      writeupContent[relativePath] = { source: writeupFile.path, style, header, modes, personalNotes, localized };
    }
    const challengeLabel = sourceHtml.match(/<pre class="banniere"[^>]*aria-label="([^"]+)"/i)?.[1] || relativePath.split('/').at(-1);
    const challengeSlug = promptSlug(challengeLabel);
    const promptScript = `<script>(function(){var command=document.querySelector('.invite .writeup-command-mode');document.querySelectorAll('[data-go]').forEach(function(button){button.addEventListener('click',function(){if(command)command.textContent=button.getAttribute('data-go');});});})();</script>`;
    const enrichedHtml = sourceHtml.replace(/<span class="invite">[\s\S]*?<\/span>/i, kaliPrompt(challengeSlug)).replace('</body>', `${promptScript}</body>`).replace(
      '<head>',
      '<head>\n<link rel="icon" type="image/svg+xml" href="../../../../favicon.svg">',
    );
    await writeFile(resolve(routeDirectory, 'index.html'), enrichedHtml, 'utf8');
  }
  const day = dayFromFolder(node.name);
  if (day) node.day = day;
  const lane = laneFromFolder(node.name);
  if (lane) node.lane = lane;
  return node;
}

const tree = await scanDirectory(sourceRoot);
const dayNodes = tree.directories.filter(node => Number.isInteger(node.day));
const challengeNodes = dayNodes.flatMap(day => day.directories);
const populatedChallengeNodes = challengeNodes.filter(node => node.hasContent);
const fileCount = tree.fileCount;

const manifest = {
  version: 1,
  source: 'WRITEUP',
  stats: {
    days: dayNodes.length,
    challengeFolders: challengeNodes.length,
    populatedChallengeFolders: populatedChallengeNodes.length,
    files: fileCount,
  },
  tree,
};

await writeFile(outputPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
await writeFile(contentOutputPath, `${JSON.stringify({ version: 1, entries: writeupContent }, null, 2)}\n`, 'utf8');
console.log(`Arborescence writeups générée : ${dayNodes.length} jours, ${challengeNodes.length} dossiers de défis, ${populatedChallengeNodes.length} dossier(s) avec contenu, ${fileCount} fichiers.`);
