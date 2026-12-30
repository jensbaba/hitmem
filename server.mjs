// Self-hosted server: serves the game and relays up to 4 players per party.  npm install && npm start
import http from 'node:http';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { cleanMsg } from './src/net.js';

const root = dirname(fileURLToPath(import.meta.url)), PORT = process.env.PORT || 8080, MAX = 4, pack = promisify(gzip);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp' };
const open = /^\/(index\.html|src\/[\w./-]+\.js|vendor\/[\w./-]+\.js|(ads|shots)\/[\w-]+\.webp)$/;

// Every file is read, packed and numbered once per version. A browser that has it already gets a short "same as before" instead of the file.
const shelf = new Map();
async function file(p) {
  const f = join(root, p), at = (await stat(f)).mtimeMs, had = shelf.get(p); if (had && had.at === at) return had;
  const body = await readFile(f), type = types[extname(p)] || 'application/octet-stream', small = /text|json/.test(type) ? await pack(body, { level: 6 }) : null, o = { at, body, type, small, tag: '"' + createHash('sha1').update(body).digest('base64url') + '"' }; shelf.set(p, o); return o;
}
const server = http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p === '/') p = '/index.html';
    p = normalize(p).replace(/\\/g, '/'); if (!open.test(p) || p.includes('..')) throw 0;
    const o = await file(p), head = { 'content-type': o.type, 'cache-control': 'no-cache', etag: o.tag, vary: 'accept-encoding' }; if (req.headers['if-none-match'] === o.tag) { res.writeHead(304, head); return res.end(); }
    const zip = o.small && /\bgzip\b/.test(req.headers['accept-encoding'] || ''), body = zip ? o.small : o.body; if (zip) head['content-encoding'] = 'gzip'; head['content-length'] = body.length; res.writeHead(200, head); res.end(body);
  } catch { res.writeHead(404); res.end('Not found'); }
});

const parties = new Map(); let next = 1; // code -> Map(id -> { ws, key, last, timer })
const RATE = 30, BURST = 60; // messages a second from one player; what is over is dropped, a later one says it all again
const GRACE = 30000; // ms a place is kept for somebody whose line broke
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 4096 });
wss.on('connection', (ws, req) => {
  req.socket.setNoDelay(true); const q = new URL(req.url, 'http://x').searchParams, code = (q.get('party') || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12), key = (q.get('key') || '').slice(0, 64);
  if (!code) return ws.close();
  const party = parties.get(code) || new Map(); parties.set(code, party);
  const tell = (o) => { const s = JSON.stringify(o); for (const c of party.values()) if (c.ws !== ws && c.ws?.readyState === 1) c.ws.send(s); };
  let id = null, seat = null; if (key) for (const [k, c] of party) if (c.key === key) { id = k; seat = c; } // back after a break
  if (!seat && party.size >= MAX) { ws.send('{"k":"full"}'); return ws.close(); }
  if (seat) { clearTimeout(seat.timer); const old = seat.ws; seat.ws = ws; old?.terminate(); } else { id = String(next++); seat = { ws, key, last: null, timer: 0 }; party.set(id, seat); }
  ws.send(JSON.stringify({ k: 'in', id, all: [...party.keys()] }));
  tell({ k: 'here', id }); // the others see somebody come in, before the first message
  for (const c of party.values()) if (c !== seat && c.last) ws.send(c.last); // a late joiner sees at once who is here and which round it is
  ws.alive = true; ws.on('pong', () => { ws.alive = true; });
  let left = BURST, at = Date.now();
  ws.on('message', (raw, binary) => {
    const now = Date.now(); left = Math.min(BURST, left + (now - at) / 1000 * RATE); at = now; if (binary || left < 1 || seat.ws !== ws) return; left--;
    let m; try { m = cleanMsg(JSON.parse(raw)); } catch { return; } if (!m) return;
    const o = { k: 'p', id, p: m.p, g: m.g, s: m.s }; seat.last = JSON.stringify(o); for (const c of party.values()) if (c !== seat && c.ws?.readyState === 1 && c.ws.bufferedAmount < 60000) c.ws.send(seat.last); // a slow line skips some, so it never falls further behind
  });
  ws.on('close', (why) => {
    if (seat.ws !== ws) return; seat.ws = null; const go = () => { party.delete(id); tell({ k: 'out', id }); if (!party.size && parties.get(code) === party) parties.delete(code); };
    if (seat.key && why !== 1000 && why !== 1001) seat.timer = setTimeout(go, GRACE); else go(); // 1000: left the game, 1001: closed the page
  });
  ws.on('error', () => ws.terminate());
});
// A line that died without a word is cut after a while; its player can come back to the same place.
setInterval(() => { for (const ws of wss.clients) { if (ws.alive === false) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 15000);
setInterval(() => { for (const ws of wss.clients) if (ws.readyState === 1) ws.send('{"k":"beat"}'); }, 4000); // so a page can tell a dead line from a quiet party
server.listen(PORT, () => console.log(`Times Square on http://localhost:${PORT}`));
