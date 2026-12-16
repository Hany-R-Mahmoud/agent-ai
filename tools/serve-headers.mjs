// Static server for the CSP and header checks: serves agent-book-game/game and applies its _headers file, as Cloudflare Workers static assets do.
// Usage: node tools/serve-headers.mjs <port>   (no dependencies; stop it by its PID)
// shortcut: _headers patterns support literals, one * splat and :name placeholders; not ! detach lines, host patterns or _redirects. Upgrade if _headers starts using them.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.resolve(repo, 'agent-book-game/game');
const port = Number(process.argv[2]);
if (!Number.isInteger(port) || port < 1 || port > 65535) { console.error('usage: node tools/serve-headers.mjs <port>'); process.exit(1); }

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};

// _headers: an unindented line is a path pattern, indented "Key: value" lines are its headers.
function parseHeaders(text) {
  const rules = [];
  for (const line of text.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) { rules.push({ pattern: line.trim(), headers: [] }); continue; }
    const i = line.indexOf(':');
    rules.at(-1).headers.push({ key: line.slice(0, i).trim(), value: line.slice(i + 1).trim() });
  }
  return rules;
}
const toRegExp = (p) => new RegExp('^' + p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace('*', '.*').replace(/:[A-Za-z]\w*/g, '[^/]+') + '$');
const rules = parseHeaders(fs.readFileSync(path.join(root, '_headers'), 'utf8')).map((r) => ({ re: toRegExp(r.pattern), headers: r.headers }));

const server = http.createServer(async (req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { pathname = null; }
  const send = (status, headers, body) => {
    const base = new Set(Object.keys(headers)); // defaults the rules may replace
    for (const r of rules) if (r.re.test(pathname ?? '/')) for (const { key, value } of r.headers) { const k = key.toLowerCase(); headers[k] = k in headers && !base.has(k) ? `${headers[k]}, ${value}` : value; } // a header set twice is joined with a comma, as on Cloudflare
    res.writeHead(status, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  };
  if (pathname === null || pathname.includes('\0')) return send(400, { 'content-type': 'text/plain' }, 'bad request');
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, { 'content-type': 'text/plain', allow: 'GET, HEAD' }, 'method not allowed');
  if (['/_headers', '/_redirects', '/.assetsignore'].includes(pathname)) return send(404, { 'content-type': 'text/plain' }, 'not found'); // Cloudflare does not serve these
  let file = path.join(root, pathname);
  if (file !== root && !file.startsWith(root + path.sep)) return send(403, { 'content-type': 'text/plain' }, 'forbidden');
  try {
    if ((await fs.promises.stat(file)).isDirectory()) file = path.join(file, 'index.html');
    const body = await fs.promises.readFile(file);
    send(200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'public, max-age=0, must-revalidate' }, body);
  } catch {
    send(404, { 'content-type': 'text/plain' }, 'not found');
  }
});
server.listen(port, '127.0.0.1', () => console.log(`serving ${root} with _headers on http://127.0.0.1:${port}/ (game at /play.html)`));
