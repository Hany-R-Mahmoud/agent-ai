// Static server for the CSP and header checks: serves vercel.json `outputDirectory` and applies its `headers`.
// Usage: node tools/serve-headers.mjs <port>   (no dependencies; stop it by its PID)
// shortcut: `source` supports literals, \x escapes, (regex) groups and :name params with * + ? modifiers (path-to-regexp style, as Vercel reads them); not has/missing, rewrites or redirects. Upgrade if vercel.json starts using them.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(fs.readFileSync(path.join(repo, 'vercel.json'), 'utf8'));
const root = path.resolve(repo, cfg.outputDirectory);
const port = Number(process.argv[2]);
if (!Number.isInteger(port) || port < 1 || port > 65535) { console.error('usage: node tools/serve-headers.mjs <port>'); process.exit(1); }

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};

// path-to-regexp subset: a "/" right before a param or group is its prefix, so "/:p*" also matches "/" and "/(.*)" matches "/" + anything.
function toRegExp(source) {
  const esc = (c) => (c === '/' ? c : c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const out = [];
  for (let i = 0; i < source.length;) {
    const m = /^(:\w+)?(\((?:\\.|[^)\\])*\))?/.exec(source.slice(i));
    if (m[0]) {
      i += m[0].length;
      const mod = /^[*+?]/.exec(source.slice(i))?.[0] ?? '';
      i += mod.length;
      const prefix = out.at(-1) === '/' ? out.pop() : '';
      const p = `(?:${m[2] ? m[2].slice(1, -1) : '[^/#?]+?'})`;
      out.push(mod === '*' ? `(?:${prefix}${p}(?:/${p})*)?` : mod === '+' ? `${prefix}${p}(?:/${p})*` : mod === '?' ? `(?:${prefix}${p})?` : prefix + p);
    } else if (source[i] === '\\') { out.push(esc(source[i + 1])); i += 2; }
    else out.push(esc(source[i++]));
  }
  return new RegExp(`^${out.join('')}/?$`);
}
const rules = (cfg.headers ?? []).map((r) => ({ re: toRegExp(r.source), headers: r.headers }));

const server = http.createServer(async (req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { pathname = null; }
  const send = (status, headers, body) => {
    for (const r of rules) if (r.re.test(pathname ?? '/')) for (const { key, value } of r.headers) headers[key.toLowerCase()] = value; // later rules win, as on Vercel
    res.writeHead(status, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  };
  if (pathname === null || pathname.includes('\0')) return send(400, { 'content-type': 'text/plain' }, 'bad request');
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, { 'content-type': 'text/plain', allow: 'GET, HEAD' }, 'method not allowed');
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
server.listen(port, '127.0.0.1', () => console.log(`serving ${root} with vercel.json headers on http://127.0.0.1:${port}/ (game at /play.html)`));
