import http from 'node:http';
import { readFile, readdir, realpath, stat } from 'node:fs/promises';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = await realpath(fileURLToPath(new URL('.', import.meta.url)));
const port = Number(process.env.PORT || 4173);
const projectArchive = JSON.parse(await readFile(resolve(root, 'mavi-projects.json'), 'utf8'));
const writeupTree = JSON.parse(await readFile(resolve(root, 'huntress-2026/writeups/writeup-tree.json'), 'utf8'));
const writeupCatalog = JSON.parse(await readFile(resolve(root, 'huntress-2026/writeups/writeup-content-catalog.json'), 'utf8'));
const publicProjects = projectArchive.projects.filter(project => project.visibility === 'public');
const hiddenProjectIds = new Set(projectArchive.projects.filter(project => project.visibility !== 'public').flatMap(project => [project.id, project.slug]).filter(Boolean));
const publicProjectArchive = {
  ...projectArchive,
  projects: publicProjects,
  relationships: (projectArchive.relationships || []).filter(link => !hiddenProjectIds.has(link.from) && !hiddenProjectIds.has(link.to)),
};
const publicGraphArchive = {
  families: (publicProjectArchive.families || []).map(({ id, order, title }) => ({ id, order, title })),
  projects: publicProjects.map(({ id, slug, title, titleFr, titlePt, tags, familyIds }) => ({ id, slug, title, titleFr, titlePt, tags: tags || [], familyIds: familyIds || [], visibility: 'public' })),
};
const projectSlugs = new Set(publicProjectArchive.projects.map(project => project.slug));
const mime = {
  '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.txt': 'text/plain; charset=utf-8',
};
const publicFiles = new Set([
  'index.html', 'mavi.css', 'mavi-work.css', 'mavi-deck.css', 'mavi-taxonomy.css', 'mavi-prelude.css', 'mavi-intro.css', 'mavi-intro.js', 'mavi-i18n.js', 'mavi.js', 'mavi-data.json', 'mavi-projects.json', 'mavi-graph.json', 'robots.txt', 'favicon.svg', '404.html',
  'projects/index.html', 'projects/detail.html', 'projects/projects.css', 'projects/projects.js', 'projects/project-detail.js', 'projects/graph/index.html', 'projects/graph/graph.js', 'projects/graph/graph.css',
  'profile/index.html', 'profile/profile.css', 'profile/profile.js',
  'certifications/index.html', 'last_6_months/index.html', 'last_6_months/recent.js', 'last_6_months/recent.css', 'last_6_months/recent.json',
  'huntress-2026/index.html', 'huntress-2026/app.js', 'huntress-2026/pre-intro.js',
  'huntress-2026/i18n.js', 'huntress-2026/styles.css', 'huntress-2026/overrides.css',
  'huntress-2026/favicon.svg', 'huntress-2026/assets/certificate.png',
  'huntress-2026/assets/mavi-stats.json', 'huntress-2026/assets/mavi-times.json', 'huntress-2026/assets/mavi-ranks.json',
  'assets/project-covers/reverse-engineering.webp', 'assets/project-covers/iot-hardware.webp', 'assets/project-covers/automation.webp', 'assets/project-covers/mobile-apps.webp', 'assets/project-covers/game-development.webp',
  'assets/project-covers/family-os-systems.webp', 'assets/project-covers/family-security.webp', 'assets/project-covers/family-game.webp', 'assets/project-covers/family-iot.webp', 'assets/project-covers/family-mobile.webp', 'assets/project-covers/family-hardware.webp',
  'assets/project-covers/family-dev-tools.webp', 'assets/project-covers/family-automation.webp', 'assets/project-covers/family-web-data.webp', 'assets/project-covers/family-ai.webp',
  'assets/project-covers/family-hardware-cyan.webp', 'assets/project-covers/family-os-systems-blue.webp', 'assets/project-covers/family-mobile-violet.webp',
  'assets/mavi/families/family-cyber.webp', 'assets/mavi/families/family-reverse.webp', 'assets/mavi/families/family-ctf.webp', 'assets/mavi/families/family-ai.webp', 'assets/mavi/families/family-bots-v2.webp', 'assets/mavi/families/family-automation.webp', 'assets/mavi/families/family-systems.webp', 'assets/mavi/families/family-devops.webp', 'assets/mavi/families/family-web.webp', 'assets/mavi/families/family-mobile.webp', 'assets/mavi/families/family-iot.webp', 'assets/mavi/families/family-games.webp', 'assets/mavi/families/family-research.webp',
  'assets/mavi/domains/domain-reverse.svg', 'assets/mavi/domains/domain-ctf.svg', 'assets/mavi/domains/domain-ai.svg', 'assets/mavi/domains/domain-infra.svg', 'assets/mavi/domains/domain-software.svg', 'assets/mavi/domains/domain-research.svg',
  'assets/mavi/families/family-cyber.svg', 'assets/mavi/families/family-reverse.svg', 'assets/mavi/families/family-ctf.svg', 'assets/mavi/families/family-ai.svg', 'assets/mavi/families/family-bots.svg', 'assets/mavi/families/family-automation.svg', 'assets/mavi/families/family-systems.svg', 'assets/mavi/families/family-devops.svg', 'assets/mavi/families/family-web.svg', 'assets/mavi/families/family-mobile.svg', 'assets/mavi/families/family-iot.svg', 'assets/mavi/families/family-games.svg', 'assets/mavi/families/family-research.svg',
  'assets/project-covers/nav-profile.webp', 'assets/project-covers/nav-projects.webp', 'assets/project-covers/nav-contact.webp',
  'huntress-2026/writeups/index.html', 'huntress-2026/writeups/writeups.css', 'huntress-2026/writeups/writeups.js', 'huntress-2026/writeups/writeup-a-little-based-override.js', 'huntress-2026/writeups/writeup-welcome-robots-override.js', 'huntress-2026/writeups/writeup-power-play-override.js', 'huntress-2026/writeups/writeup-day02-override.js', 'huntress-2026/writeups/writeup-day07-override.js', 'huntress-2026/writeups/writeup-tree.json', 'huntress-2026/writeups/writeup-content.json', 'huntress-2026/writeups/writeup-content-catalog.json', 'huntress-2026/writeups/writeup-template.json', 'huntress-2026/writeups/writeup-content-day_01.json', 'huntress-2026/writeups/writeup-content-day_02.json', 'huntress-2026/writeups/writeup-content-day_03.json', 'huntress-2026/writeups/writeup-content-day_06.json', 'huntress-2026/writeups/writeup-content-day_30.json',
  'huntress-2026/writeups/writeup-day07-evidence.js',
  'huntress-2026/writeups/day_03/binary_reverse_engineering_day_03_managed_configuration/index.html',
  'huntress-2026/writeups/day_03/metadata_forensics_day_03_bom_voyage/index.html',
  'huntress-2026/writeups/day_03/mobile_android_day_03_intent_injection/index.html',
  'huntress-2026/writeups/day_03/script_analysis_day_03_batch_expansion/index.html',
  'huntress-2026/writeups/day_03/warmups_day_03/index.html',
  'huntress-2026/play/index.html', 'huntress-2026/play/play.css', 'huntress-2026/play/play.js',
  'hack-the-box/index.html', 'hack-the-box/styles.css', 'hack-the-box/app.js',
]);
function addWriteupRoutes(node) {
  if (node?.writeup?.url) publicFiles.add(`huntress-2026/writeups/${node.writeup.url.replace(/^\.\//, '')}index.html`);
  for (const child of node?.directories || []) addWriteupRoutes(child);
}
addWriteupRoutes(writeupTree.tree);
for (const row of Object.values(writeupCatalog.entries || {})) {
  const file = String(row?.file || '').replace(/^\.\//, '').replaceAll('\\', '/');
  if (file && !file.includes('..')) publicFiles.add(`huntress-2026/writeups/${file}`);
}
const structuredContentDir = resolve(root, 'huntress-2026/writeups/content');
for (const entry of await readdir(structuredContentDir, { withFileTypes: true })) {
  if (entry.isFile() && /^[a-z0-9_-]+\.json$/i.test(entry.name)) publicFiles.add(`huntress-2026/writeups/content/${entry.name}`);
}

// Serve only cover images explicitly referenced by public project records.
for (const project of publicProjects) {
  const cover = project.cover;
  if (typeof cover === 'string' && /^[^/\\]+\.(?:webp|png|jpe?g)$/i.test(cover)) publicFiles.add(`assets/project-covers/${cover}`);
  for (const mediaPath of project.media || []) {
    if (typeof mediaPath !== 'string') continue;
    const normalizedPath = mediaPath.replaceAll('\\', '/');
    const parts = normalizedPath.split('/');
    if (normalizedPath.startsWith('assets/project-covers/') && parts.every(part => part && part !== '.' && part !== '..')) {
      publicFiles.add(normalizedPath);
    }
  }
}

function setSecurityHeaders(res, allowWriteupInlineScript = false) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', allowWriteupInlineScript ? 'SAMEORIGIN' : 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    `script-src 'self'${allowWriteupInlineScript ? " 'unsafe-inline'" : ''}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    `frame-ancestors ${allowWriteupInlineScript ? "'self'" : "'none'"}`,
  ].join('; '));
}

function insideRoot(file) {
  const path = relative(root, file);
  return path === '' || (!isAbsolute(path) && !path.startsWith(`..${sep}`) && path !== '..');
}

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

const server = http.createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    setSecurityHeaders(res);
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }

  try {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = decodeURIComponent(url.pathname);
    const isWriteupRoute = /^\/huntress-2026\/writeups\/day_\d+\//i.test(pathname);
    setSecurityHeaders(res, isWriteupRoute);
    if (pathname === '/huntress-2026') {
      res.writeHead(308, { Location: '/huntress-2026/' });
      return res.end();
    }
    if (pathname === '/huntress-2026/writeups') {
      res.writeHead(308, { Location: '/huntress-2026/writeups/' });
      return res.end();
    }
    if (pathname === '/projects') {
      res.writeHead(308, { Location: '/projects/' });
      return res.end();
    }
    if (pathname === '/projects/graph') {
      res.writeHead(308, { Location: '/projects/graph/' });
      return res.end();
    }
    if (pathname === '/profile') {
      res.writeHead(308, { Location: '/profile/' });
      return res.end();
    }
    if (pathname === '/certifications') {
      res.writeHead(308, { Location: '/certifications/' });
      return res.end();
    }
    if (pathname === '/last_3_months' || pathname === '/last_3_months/') {
      res.writeHead(308, { Location: '/last_6_months/' });
      return res.end();
    }
    if (pathname === '/last_6_months') {
      res.writeHead(308, { Location: '/last_6_months/' });
      return res.end();
    }
    const projectMatch = pathname.match(/^\/projects\/(?!graph\/?$)([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/);
    const project = projectMatch ? projectArchive.projects.find(item => item.slug === projectMatch[1]) : null;
    if (projectMatch && !projectSlugs.has(projectMatch[1])) {
      res.writeHead(404);
      return res.end();
    }
    const segments = pathname.split(/[\\/]+/).filter(Boolean);
    if (segments.some(part => part.startsWith('.'))) {
      res.writeHead(404);
      return res.end();
    }
    const route = project ? '/projects/detail.html' : pathname === '/' ? '/index.html' : pathname.endsWith('/') ? `${pathname}index.html` : pathname;
    const candidate = resolve(root, `.${route}`);
    if (!insideRoot(candidate)) {
      res.writeHead(404);
      return res.end();
    }
    const publicPath = relative(root, candidate).replaceAll('\\', '/');
    if (!publicFiles.has(publicPath)) {
      res.writeHead(404);
      return res.end();
    }
    const virtualJson = publicPath === 'mavi-projects.json' || publicPath === 'mavi-graph.json';
    const file = virtualJson ? candidate : await realpath(candidate);
    if ((!virtualJson && !insideRoot(file)) || (!virtualJson && !(await stat(file)).isFile())) {
      res.writeHead(404);
      return res.end();
    }
    let body = publicPath === 'mavi-projects.json'
      ? Buffer.from(JSON.stringify(publicProjectArchive), 'utf8')
      : publicPath === 'mavi-graph.json'
        ? Buffer.from(JSON.stringify(publicGraphArchive), 'utf8')
      : await readFile(file);
    if (project) {
      const html = body.toString('utf8')
        .replaceAll('{{PROJECT_TITLE}}', escapeHtml(`${project.title} — Mavi`))
        .replaceAll('{{PROJECT_DESCRIPTION}}', escapeHtml(project.summary));
      body = Buffer.from(html, 'utf8');
    }
    const cacheControl = project || publicPath.startsWith('hack-the-box/') || publicPath.endsWith('.html') || publicPath === 'mavi-projects.json'
      ? 'no-cache'
      : url.searchParams.has('v')
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=3600';
    res.writeHead(200, {
      'Content-Type': mime[extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': cacheControl,
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch (error) {
    const missing = ['ENOENT', 'ENOTDIR', 'EACCES', 'EISDIR', 'ERR_INVALID_URI'].includes(error.code);
    res.writeHead(missing ? 404 : 400);
    res.end();
  }
});

const host = process.env.HOST || '127.0.0.1';
server.listen(port, host, () => {
  const displayHost = host === '0.0.0.0' ? '127.0.0.1' : host;
  console.log(`Mavi site running at http://${displayHost}:${port}`);
});

