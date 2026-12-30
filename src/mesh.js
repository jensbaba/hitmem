// PLAYING TOGETHER WITHOUT A SERVER OF OUR OWN. The page may stand on any plain web space: the players talk to each other directly (WebRTC).
// To find one another they meet at public MQTT brokers, on a topic that follows from the party code. All of them are used at once, so one that is
// down does no harm. Everything that passes a broker is sealed with a key that also follows from the code: a broker sees noise.
// When two players cannot reach each other directly (strict networks), what they have to say goes round by the broker, a little less often.
//
//   hi   { i: id, t: place in the row or null, u: count, k: 'hi', w: [ids it has a line to] }      now and then, to everybody
//   sig  { ..., k: 'sig', to, g: generation, d: { sdp } | { ice } }                                 to one
//   p    { ..., k: 'p', m: { p, g, s } }                                                            the game itself, when it has to go round
//   bye  { ..., k: 'bye' }
import { Sync } from './together.js';

const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }, { urls: 'stun:stun.cloudflare.com:3478' }];
const PATIENCE = 30000, SILENT = 11000, HELLO = 3500, ROUND = 120; // ms: for the whole line, for one friend, between two greetings, between two messages by the broker
const nap = (ms) => new Promise((r) => setTimeout(r, ms)), enc = new TextEncoder(), dec = new TextDecoder(), ID = /^[0-9a-f]{12}$/;
const hex = (a) => Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');

/** The little of MQTT 3.1.1 that is needed: connect, listen, publish without receipts. Opens itself again when it closes. */
class Broker {
  constructor(url, topic, onMessage, onOpen) { this.url = url; this.topic = topic; this.onMessage = onMessage; this.onOpen = onOpen; this.up = false; this.over = false; this.wait = 1500; this.open(); }
  open() {
    let ws; try { ws = new WebSocket(this.url, 'mqtt'); } catch { this.failed = true; return; } this.ws = ws; ws.binaryType = 'arraybuffer'; let left = new Uint8Array(0);
    ws.onopen = () => { const id = enc.encode('ts' + hex(crypto.getRandomValues(new Uint8Array(9)))); this.put(0x10, [0, 4, 77, 81, 84, 84, 4, 2, 0, 40, id.length >> 8, id.length & 255, ...id]); };
    ws.onmessage = (e) => {
      if (ws !== this.ws || !(e.data instanceof ArrayBuffer)) return; const a = new Uint8Array(e.data), b = new Uint8Array(left.length + a.length); b.set(left); b.set(a, left.length); let at = 0;
      for (;;) { // a frame may hold half a packet, or several
        if (b.length - at < 2) break; let n = 0, k = 1, i = at + 1, end = false; while (i < b.length && i < at + 5) { const c = b[i++]; n += (c & 127) * k; k *= 128; if (!(c & 128)) { end = true; break; } } if (!end || b.length - i < n) break;
        this.packet(b[at], b.subarray(i, i + n)); at = i + n;
      }
      left = b.slice(at); if (left.length > 65536) left = new Uint8Array(0);
    };
    ws.onclose = () => { if (ws !== this.ws) return; this.up = false; this.failed = true; clearInterval(this.beat); if (!this.over) { this.again = setTimeout(() => this.open(), this.wait); this.wait = Math.min(12000, this.wait * 1.7); } };
  }
  put(head, body) { if (this.ws.readyState !== 1) return; const n = [], B = body.length; let r = B; do { let c = r % 128; r = Math.floor(r / 128); if (r) c |= 128; n.push(c); } while (r); const o = new Uint8Array(1 + n.length + B); o[0] = head; o.set(n, 1); o.set(body, 1 + n.length); try { this.ws.send(o); } catch { /* onclose follows */ } }
  packet(head, b) {
    const k = head >> 4;
    if (k === 2) { if (b[1] !== 0) { this.ws.close(); return; } const T = enc.encode(this.topic); this.put(0x82, [0, 1, T.length >> 8, T.length & 255, ...T, 0]); }
    else if (k === 9) { this.up = true; this.failed = false; this.wait = 1500; clearInterval(this.beat); this.beat = setInterval(() => this.put(0xc0, []), 15000); this.onOpen(); }
    else if (k === 3) { const l = b[0] << 8 | b[1]; let i = 2 + l; if ((head >> 1) & 3) i += 2; if (i <= b.length) this.onMessage(b.slice(i)); }
  }
  publish(data) { if (!this.up || this.ws.bufferedAmount > 40000) return; const T = enc.encode(this.topic), o = new Uint8Array(2 + T.length + data.length); o[0] = T.length >> 8; o[1] = T.length & 255; o.set(T, 2); o.set(data, 2 + T.length); this.put(0x30, o); }
  close() { this.over = true; clearTimeout(this.again); clearInterval(this.beat); if (this.up) this.put(0xe0, []); try { this.ws?.close(); } catch { /* never opened */ } }
}

/** Topic and key, both out of the code. Slow on purpose, so nobody tries all codes. */
async function secrets(code) {
  const raw = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']), bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('times square 42-48'), iterations: 60000 }, raw, 384));
  return { topic: 'tsq2/' + hex(bits.slice(32)), key: await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']) };
}
const brokers = () => { const q = new URLSearchParams(location.search).get('broker'); return q && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /^wss?:\/\//.test(q) ? q.split(',') : BROKERS; }; // another meeting place only while testing at home

/** The line to one other player. */
class Line {
  constructor(id, own, signal, onText) { this.id = id; this.own = own; this.signal = signal; this.onText = onText; this.gen = 0; this.pc = null; this.ch = null; this.t = null; this.seen = this.heard = Date.now(); this.tried = 0; this.fails = 0; this.newest = 0; this.first = own < id; }
  get open() { return !!this.ch && this.ch.readyState === 'open'; }
  /** direct and heard lately: nothing has to go round for this one. */
  get good() { return this.open && Date.now() - this.heard < 3000; }
  fresh(gen) {
    this.shut(); this.gen = gen; this.queue = []; const pc = this.pc = new RTCPeerConnection({ iceServers: ICE, iceCandidatePoolSize: 0 }), ch = this.ch = pc.createDataChannel('g', { negotiated: true, id: 0, ordered: false, maxRetransmits: 0 });
    let list = [], timer = 0; pc.onicecandidate = (e) => { if (pc !== this.pc) return; if (e.candidate) list.push({ c: e.candidate.candidate, m: e.candidate.sdpMid, l: e.candidate.sdpMLineIndex }); if (!timer) timer = setTimeout(() => { timer = 0; if (pc === this.pc && list.length) this.signal(this.id, gen, { ice: list }); list = []; }, 60); };
    ch.onopen = () => { if (ch === this.ch) { this.heard = Date.now(); this.fails = 0; } }; ch.onmessage = (e) => { if (ch === this.ch && typeof e.data === 'string' && e.data.length < 8192) { this.heard = this.seen = Date.now(); this.onText(this, e.data); } };
  }
  async offer() { this.tried = Date.now(); this.fresh(this.gen + 1); const pc = this.pc, g = this.gen; try { await pc.setLocalDescription(await pc.createOffer()); if (pc === this.pc) this.signal(this.id, g, { sdp: pc.localDescription.sdp, type: 'offer' }); } catch (e) { console.warn('Line:', e.message); } }
  async hear(g, d) {
    try {
      if (d.type === 'offer' && typeof d.sdp === 'string') { if (this.first || g <= this.gen && this.pc) return; const pend = this.early?.g === g ? this.early.L : []; this.early = null; this.fresh(g); const pc = this.pc; await pc.setRemoteDescription({ type: 'offer', sdp: d.sdp }); await pc.setLocalDescription(await pc.createAnswer()); if (pc !== this.pc) return; this.signal(this.id, g, { sdp: pc.localDescription.sdp, type: 'answer' }); this.queue.push(...pend); this.drain(); }
      else if (d.type === 'answer' && typeof d.sdp === 'string') { if (!this.first || g !== this.gen || this.pc?.signalingState !== 'have-local-offer') return; await this.pc.setRemoteDescription({ type: 'answer', sdp: d.sdp }); this.drain(); }
      else if (Array.isArray(d.ice)) { if (g > this.gen && !this.first) { if (this.early?.g !== g) this.early = { g, L: [] }; this.early.L.push(...d.ice.slice(0, 40)); return; } if (g !== this.gen || !this.pc) return; this.queue.push(...d.ice.slice(0, 40)); this.drain(); }
    } catch (e) { console.warn('Line:', e.message); }
  }
  drain() { const pc = this.pc; if (!pc?.remoteDescription) return; for (const c of this.queue.splice(0)) if (typeof c?.c === 'string') pc.addIceCandidate({ candidate: c.c, sdpMid: c.m ?? null, sdpMLineIndex: c.l ?? null }).catch(() => {}); }
  /** Called twice a second: whoever makes the offers tries again when a line does not come, or has died. */
  tend(now) { if (!this.first || typeof RTCPeerConnection === 'undefined') return; if (!this.pc) { this.offer(); return; } const quiet = now - this.heard, wait = Math.min(30000, 7000 * (1 + this.fails)); if (this.open ? quiet > 5000 : now - this.tried > wait) if (now - this.tried > wait) { this.fails++; this.offer(); } }
  send(s) { if (this.open && this.ch.bufferedAmount < 60000) try { this.ch.send(s); } catch { /* it closes by itself */ } }
  shut() { const pc = this.pc, ch = this.ch; this.pc = this.ch = null; if (ch) ch.onopen = ch.onmessage = null; if (pc) { pc.onicecandidate = null; try { pc.close(); } catch { /* closed already */ } } }
}

/** Same promise as viaSocket() in net.js. clean(m) checks a message; max: players in one party. */
export async function viaMesh(code, onPlayers, onLost, onGap, clean, max) {
  if (!globalThis.crypto?.subtle) throw new Error('Playing online needs a secure page.');
  const { topic, key } = await secrets(code), own = hex(crypto.getRandomValues(new Uint8Array(6))), lines = new Map(), msgs = new Map(), sync = new Sync(), seen = new Set(), gone = new Map(); let place = null, count = 0, over = false, ready = false, gap = 0, roundAt = 0, wantRound = null, roundTimer = 0;
  const L = brokers().map((u) => new Broker(u, topic, (b) => void unseal(b), () => { hi(); })), any = () => L.some((b) => b.up);
  const seal = async (o) => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify({ i: own, t: place, u: ++count, ...o })))), b = new Uint8Array(12 + c.length); b.set(iv); b.set(c, 12); for (const q of L) q.publish(b); };
  const hi = () => seal({ k: 'hi', w: [...lines.values()].filter((l) => l.good).map((l) => l.id) }), signal = (to, g, d) => void seal({ k: 'sig', to, g, d });
  /** Everybody who has a place in the row, longest here first. */
  const ids = () => { const A = [...lines.values()].filter((l) => l.t !== null).map((l) => [l.t, l.id]); if (place !== null) A.push([place, own]); return A.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1)).map((q) => q[1]); };
  const tell = () => { const I = ids().slice(0, max); if (ready && !I.includes(own)) return end(); sync.settle(I, own); for (const k of msgs.keys()) if (!I.includes(k)) msgs.delete(k); if (ready) onPlayers(msgs, I); };
  const drop = (id) => { const l = lines.get(id); if (!l) return; l.shut(); lines.delete(id); msgs.delete(id); tell(); };
  const take = (l, m) => { const c = clean(m); if (!c || !c.s || c.s[0] <= l.newest && l.newest - c.s[0] < 60000) return; l.newest = c.s[0]; l.seen = Date.now(); sync.hear(l.id, c.s, own); if (l.t === null) return; msgs.set(l.id, c); tell(); }; // an older one that comes in late has nothing new to say
  const text = (l, s) => { if (s === '.') return; let o; try { o = JSON.parse(s); } catch { return; } if (o && typeof o === 'object') { if (Number.isFinite(o.t) && l.t !== o.t) { l.t = o.t; } take(l, o); } };
  async function unseal(b) {
    if (over || b.length < 30 || b.length > 20000) return; let o; try { o = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12)))); } catch { return; } // somebody else's noise
    if (over || !o || !ID.test(o.i) || o.i === own || !Number.isInteger(o.u)) return; const once = o.i + o.u; if (seen.has(once)) return; seen.add(once); if (seen.size > 600) for (const k of seen) { seen.delete(k); if (seen.size < 400) break; }
    if (o.k === 'bye') { gone.set(o.i, Date.now()); drop(o.i); return; } if (gone.has(o.i)) return;
    let l = lines.get(o.i); if (!l) { if (lines.size > 7) return; lines.set(o.i, l = new Line(o.i, own, signal, text)); hi(); l.tend(Date.now()); } l.seen = Date.now(); const t = Number.isFinite(o.t) ? o.t : null; if (t !== null && l.t !== t) { l.t = t; tell(); }
    if (o.k === 'sig' && o.to === own && Number.isInteger(o.g) && o.d && typeof o.d === 'object') l.hear(o.g, o.d); else if (o.k === 'p') take(l, o.m);
  }
  const send = (o) => {
    if (over) return; const m = { ...o, s: sync.stamp() }, s = JSON.stringify({ ...m, t: place }); let round = false; for (const l of lines.values()) if (l.good) l.send(s); else { l.send(s); round = true; }
    if (!round) { wantRound = null; return; } wantRound = m; const wait = ROUND - (Date.now() - roundAt), go = () => { roundTimer = 0; if (!wantRound || over) return; roundAt = Date.now(); seal({ k: 'p', m: wantRound }); wantRound = null; }; if (wait <= 0) go(); else if (!roundTimer) roundTimer = setTimeout(go, wait);
  };
  const stop = () => { over = true; clearInterval(watch); clearInterval(greet); clearTimeout(roundTimer); for (const l of lines.values()) l.shut(); setTimeout(() => L.forEach((b) => b.close()), 400); };
  const end = () => { if (over) return; seal({ k: 'bye' }); stop(); lines.clear(); msgs.clear(); onLost(); };
  const greet = setInterval(() => { if (!document.hidden || Math.random() < .5) hi(); }, HELLO);
  const watch = setInterval(() => {
    const now = Date.now(); for (const l of [...lines.values()]) { l.tend(now); l.send('.'); if (now - l.seen > SILENT && any()) drop(l.id); }
    // Nobody can be heard and no broker is there: it is this computer that lost its line.
    const cut = !any() && ![...lines.values()].some((l) => now - l.seen < 4000); if (cut && !gap) { gap = now; if (ready) onGap(true); } else if (!cut && gap) { gap = 0; hi(); if (ready) { onGap(false); tell(); } } if (gap && now - gap > PATIENCE) end();
    for (const [k, at] of gone) if (now - at > 60000) gone.delete(k);
  }, 500);
  try {
    for (const from = Date.now(); !any();) { if (Date.now() - from > 11000 || L.every((b) => b.failed && !b.up) && Date.now() - from > 6000) throw new Error('Could not reach the game network.'); await nap(80); }
    // Who is here already? Then a place behind them in the row, and the clocks side by side.
    for (let i = 0; i < 8; i++) { if (i === 2 || i === 5) hi(); await nap(200); if (i > 4 && !lines.size) break; } const before = [...lines.values()].filter((l) => l.t !== null); if (before.length >= max) throw new Error(`That party already has ${max} players.`);
    if (lines.size) for (const from = Date.now(); Date.now() - from < 4500 && !over;) { if (ids().length) { send({ p: [0, 0, 0, 0, 0], g: null }); sync.settle([...ids(), own], own); if (sync.ok && [...lines.values()].every((l) => l.good || Date.now() - from > 2600)) break; } else if (Date.now() - from > 1500) break; await nap(90); }
    place = Math.max(0, ...[...lines.values()].map((l) => l.t ?? 0)) + 1; hi(); await nap(lines.size ? 350 : 60); if (ids().indexOf(own) >= max) throw new Error(`That party already has ${max} players.`); ready = true; // two may have come in at the same moment
  } catch (e) { seal({ k: 'bye' }); stop(); throw e; }
  setTimeout(tell, 0); return { id: own, get eager() { return sync.eager; }, send, leave: () => { if (over) return; seal({ k: 'bye' }); stop(); }, /** 0: no direct lines, 1: all direct */ get direct() { const A = [...lines.values()]; return A.length ? A.filter((l) => l.good).length / A.length : 1; } };
}
