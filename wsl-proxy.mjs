// Local development helper only. It is deliberately excluded from GitHub Pages builds.
import http from 'node:http';
import { execFileSync } from 'node:child_process';

const port = Number(process.env.PORT || 4173);
const distro = process.env.WSL_DISTRO || 'kali-linux';
const resolveHost = () => {
  const host = execFileSync('wsl.exe', ['-d', distro, '--', 'hostname', '-I'], { encoding: 'utf8' })
    .trim().split(/\s+/).find(Boolean);
  if (!host) throw new Error(`Unable to resolve WSL address for ${distro}`);
  return host;
};
let targetHost = resolveHost();

const server = http.createServer((request, response) => {
  const proxy = http.request({ host: targetHost, port, method: request.method, path: request.url, headers: request.headers }, (upstream) => {
    response.writeHead(upstream.statusCode || 502, upstream.headers);
    upstream.pipe(response);
  });
  proxy.on('error', (error) => {
    try { targetHost = resolveHost(); } catch {}
    if (!response.headersSent) response.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' });
    response.end(`WSL proxy error: ${error.message}`);
  });
  request.pipe(proxy);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`WSL proxy ${targetHost}:${port} -> http://127.0.0.1:${port}`);
});
