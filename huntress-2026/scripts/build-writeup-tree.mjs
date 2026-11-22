import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const websiteRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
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

const writeupLocales = ['en', 'pt'];
const writeupModes = ['notes', 'expert', 'medias', 'cyber'];

async function readOptional(path) {
  try {
    return (await readFile(path, 'utf8')).trim();
  } catch {
    return '';
  }
}

async function loadContentOverrides(relativePath) {
  const sourceDirectory = resolve(sourceRoot, relativePath, 'source');
  const modes = { fr: {}, en: {}, pt: {} };
  for (const locale of ['fr', ...writeupLocales]) {
    for (const mode of writeupModes) {
      const value = await readOptional(resolve(sourceDirectory, `mode-${mode}.${locale}.html`));
      if (value) modes[locale][mode] = value;
    }
  }
  const personalNotes = {};
  for (const locale of writeupLocales) {
    const value = await readOptional(resolve(sourceDirectory, `notes_personnelles.${locale}.fragment.html`));
    if (value) personalNotes[locale] = value;
  }
  return { modes, personalNotes };
}

function replaceModeSections(html, overrides) {
  if (!Object.keys(overrides).length) return html;
  const matches = extractSectionElements(html, attributes => {
    const classes = attributes.match(/\bclass="([^"]*)"/i)?.[1] || '';
    return /(^|\s)mode(\s|$)/i.test(classes) && attributes.match(/\bdata-mode="([^"]+)"/i);
  });
  let result = html;
  for (const match of matches.reverse()) {
    const mode = match.attributes.match(/\bdata-mode="([^"]+)"/i)?.[1];
    if (!mode || !overrides[mode]) continue;
    result = `${result.slice(0, match.start)}${match.opening}\n${overrides[mode]}\n${match.closing}${result.slice(match.end)}`;
  }
  return result;
}

// Les write-ups récents contiennent des sections de présentation à l’intérieur
// de la section « mode ». Une expression régulière non équilibrée s’arrêterait
// au premier </section> imbriqué et tronquerait le contenu embarqué. Je parcours
// donc les balises section avec une petite pile afin de conserver chaque bloc
// complet, y compris ses sections filles.
function extractSectionElements(html, predicate) {
  const tokenPattern = /<section\b[^>]*>|<\/section\s*>/gi;
  const stack = [];
  const result = [];
  for (const token of html.matchAll(tokenPattern)) {
    const tokenText = token[0];
    if (/^<section\b/i.test(tokenText)) {
      const attributes = tokenText.replace(/^<section\b/i, '').replace(/>$/, '');
      stack.push({ start: token.index, openingEnd: token.index + tokenText.length, opening: tokenText, attributes });
      continue;
    }
    const opening = stack.pop();
    if (!opening || !predicate(opening.attributes)) continue;
    result.push({
      start: opening.start,
      end: token.index + tokenText.length,
      opening: opening.opening,
      closing: tokenText,
      attributes: opening.attributes,
    });
  }
  return result;
}

// Older writeups keep their translated expert text in one full HTML file
// under <section class="lang" lang="fr|en|pt"> instead of the newer
// mode-*.html fragments. Normalize that legacy shape into the same content
// object so every writeup is embedded by the site, regardless of its age.
function extractLegacyLocalizedModes(html) {
  const result = { fr: {}, en: {}, pt: {} };
  const pattern = /<section\s+class="lang"[^>]*\blang="(fr|en|pt)"[^>]*>([\s\S]*?)<\/section>/gi;
  for (const match of html.matchAll(pattern)) {
    const locale = match[1].toLowerCase();
    const body = match[2].trim();
    if (body) result[locale].expert = body;
  }
  return result;
}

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
      if (entry.name === '_tools' || entry.name === 'backups') continue;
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
    const contentOverrides = await loadContentOverrides(relativePath);
    if (personalNotes && !contentOverrides.modes.fr.notes) {
      contentOverrides.modes.fr.notes = `<div class="public"><b>[1] MES NOTES</b> · résolution, blocages, vérifications et résultat.</div>${personalNotes}`;
    }
    const sourceHtmlWithOverrides = replaceModeSections(sourceHtml, contentOverrides.modes.fr);
    const modes = {};
    const modeSections = extractSectionElements(sourceHtmlWithOverrides, attributes => {
      const classes = attributes.match(/\bclass="([^"]*)"/i)?.[1] || '';
      return /(^|\s)mode(\s|$)/i.test(classes) && attributes.match(/\bdata-mode="([^"]+)"/i);
    });
    for (const match of modeSections) {
      const mode = match.attributes.match(/\bdata-mode="([^"]+)"/i)?.[1];
      if (mode) modes[mode] = sourceHtmlWithOverrides.slice(match.start + match.opening.length, match.end - match.closing.length).trim();
    }
    const legacyLocalizedModes = extractLegacyLocalizedModes(sourceHtml);
    if (!Object.keys(modes).length && Object.keys(legacyLocalizedModes.fr).length) {
      Object.assign(modes, legacyLocalizedModes.fr);
    }
    const localized = Object.fromEntries(Object.entries(day01Locales[relativePath] || {}).map(([locale, value]) => [locale, {
      ...value,
      modes: value?.modes ? { ...value.modes } : value?.modes,
    }]));
    for (const locale of writeupLocales) {
      const localizedModes = {
        ...(legacyLocalizedModes[locale] || {}),
        ...contentOverrides.modes[locale],
      };
      const localizedNotes = contentOverrides.personalNotes[locale];
      if (!Object.keys(localizedModes).length && !localizedNotes) continue;
      localized[locale] ||= {};
      localized[locale].modes = { ...(localized[locale].modes || {}), ...localizedModes };
      if (localizedNotes) localized[locale].personalNotes = localizedNotes;
    }
    if (contentOverrides.personalNotes.fr) personalNotes = contentOverrides.personalNotes.fr;
    const hasContent = Object.keys(modes).length || Object.keys(localized).length || personalNotes;
    if (hasContent) {
      writeupContent[relativePath] = { source: writeupFile.path, style, header, modes, personalNotes, localized };
    }
    const challengeLabel = sourceHtml.match(/<pre class="banniere"[^>]*aria-label="([^"]+)"/i)?.[1] || relativePath.split('/').at(-1);
    const challengeSlug = promptSlug(challengeLabel);
    const promptScript = `<script>(function(){var command=document.querySelector('.invite .writeup-command-mode');document.querySelectorAll('[data-go]').forEach(function(button){button.addEventListener('click',function(){if(command)command.textContent=button.getAttribute('data-go');});});})();</script>`;
    const enrichedHtml = sourceHtmlWithOverrides.replace(/<span class="invite">[\s\S]*?<\/span>/i, kaliPrompt(challengeSlug)).replace('</body>', `${promptScript}</body>`).replace(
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
const contentChunks = {};
for (const [relativePath, entry] of Object.entries(writeupContent)) {
  const dayMatch = relativePath.match(/^(day_\d+)/i);
  const dayKey = dayMatch ? dayMatch[1].toLowerCase() : 'other';
  contentChunks[dayKey] ||= {};
  contentChunks[dayKey][relativePath] = entry;
}
const contentManifestEntries = {};
for (const [dayKey, entries] of Object.entries(contentChunks)) {
  const fileName = `writeup-content-${dayKey}.json`;
  await writeFile(resolve(websiteRoot, 'huntress-2026', 'writeups', fileName), `${JSON.stringify({ version: 1, day: dayKey, entries }, null, 2)}\n`, 'utf8');
  for (const relativePath of Object.keys(entries)) contentManifestEntries[relativePath] = { contentFile: fileName };
}
// Keep the root manifest self-contained.  The local preview server exposes a
// deliberately small allow-list, and an inline index means an archive page
// can render even when a host has not yet reloaded its generated chunk list.
// Day chunks remain available for tooling and future deployments, while the
// browser always has a reliable single-file fallback for every write-up.
await writeFile(contentOutputPath, `${JSON.stringify({ version: 1, entries: writeupContent }, null, 2)}\n`, 'utf8');
console.log(`Arborescence writeups générée : ${dayNodes.length} jours, ${challengeNodes.length} dossiers de défis, ${populatedChallengeNodes.length} dossier(s) avec contenu, ${fileCount} fichiers.`);
