// Connection server for Christmas Chess.
// 1) It introduces players to each other (signalling). Moves and live chat go directly between players.
// 2) It keeps the recent lobby chat (last 100 messages, at most 24 hours old) so people who arrive later can read it.
const express = require('express');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { ExpressPeerServer } = require('peer');

const port = Number(process.env.PORT) || 9000;
const KEEP = 100, MAX_AGE = 24 * 3600 * 1000;
const FILE = path.join(process.env.CHAT_DIR || __dirname, 'chat-history.json');

/* ---- chat history (memory + a small file, so a quick restart does not lose it) ---- */
let chat = [];
try { chat = JSON.parse(fs.readFileSync(FILE, 'utf8')); if (!Array.isArray(chat)) chat = []; } catch (e) { chat = []; }
const prune = () => { const lim = Date.now() - MAX_AGE; chat = chat.filter(x => x.ts > lim).slice(-KEEP); };
let saveT = 0;
const save = () => { if (saveT) return; saveT = setTimeout(() => { saveT = 0; try { fs.writeFileSync(FILE, JSON.stringify(chat)); } catch (e) {} }, 2000); };
prune();

const cleanName = s => String(s == null ? '' : s).normalize('NFKC').replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
const cleanText = s => String(s == null ? '' : s).normalize('NFKC').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 160);
const hits = new Map();                       // ip -> recent post times (a simple flood limit)
const limited = ip => {
  const now = Date.now(), a = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (a.length >= 30) { hits.set(ip, a); return true; }
  a.push(now); hits.set(ip, a); return false;
};
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some(t => now - t < 60000)) hits.delete(k); prune(); }, 60000).unref();

const app = express();
app.set('trust proxy', true);
app.use('/chat', (req, res, next) => {
  res.set({ 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Cache-Control': 'no-store' });
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.get('/chat', (req, res) => { prune(); res.json({ list: chat }); });
app.post('/chat', express.json({ limit: '2kb' }), (req, res) => {
  const b = req.body || {};
  const u = cleanName(b.u), m = cleanText(b.m), mid = String(b.mid || '').replace(/[^\w-]/g, '').slice(0, 24), id = String(b.id || '').replace(/[^\w-]/g, '').slice(0, 6);
  if (!u || !m || !mid) return res.status(400).json({ ok: false });
  if (limited(req.ip)) return res.status(429).json({ ok: false });
  if (!chat.some(x => x.mid === mid)) {
    const now = Date.now(), ts = Number(b.ts);
    chat.push({ mid, id, u, m, ts: ts > now - 300000 && ts <= now + 60000 ? ts : now });   // trust the sender's clock only when it is close to ours
    chat.sort((x, y) => x.ts - y.ts); prune(); save();
  }
  res.json({ ok: true });
});
app.get('/', (req, res) => res.type('text').send('Christmas Chess connection server is running.'));

const server = http.createServer(app);
app.use('/', ExpressPeerServer(server, {
  path: '/',
  key: 'peerjs',            // the default key the game uses
  proxied: true,            // hosting services put a proxy in front
  allow_discovery: false,   // nobody can list the players
  alive_timeout: 20000,     // forget a player 20 s after they vanish (the game pings every 5 s), so stale names clear quickly
  concurrent_limit: 1000,
  corsOptions: { origin: true },
}));
server.listen(port, '0.0.0.0', () => console.log('Christmas Chess connection server listening on port ' + port));
