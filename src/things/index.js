// THINGS TO PLAY WITH. They stand in the street in every kind of game, dealt anew each round from its seed, the same for everybody.
//
//   stall     fruit that rolls: whoever runs over it goes down         feeder    seed brings pigeons, and pigeons tell when somebody comes
//   dog       follows a trail                                           cradle    up along a front, for whoever wants to see far
//   balloon   a goldfish on ropes; walk along and be one of four        brolly    when it rains everybody has one, or ought to
//   movers    a wardrobe on its way, with room for one                  music     dance, and stop when it stops
//   toy       a small car with a camera on it                           scooter   fast, and nobody overlooks it
//   cups      three of them, and a pea                                  hydrant   water that pushes
//   column    a picture on it is seen by everybody who passes
//
// Each of them is one object in standing.js or going.js: deal(q, D) puts it down, use() says what a hand can do there, happen() is what follows when somebody did it,
// here or on another screen, and update() moves and draws it. What moves by itself is a function of the clock, so nobody has to send it.
import * as THREE from 'three';
import { Builder, rng } from '../kit.js';
import { groundY } from '../layout.js';
import { Folk } from '../versus/folk.js';
import { mine } from '../versus/wear.js';
import { MODEL } from './models.js';
import { STANDING } from './standing.js';
import { GOING } from './going.js';
import { FUN } from './fun.js';
import { Dares } from './dares.js';

const PI = Math.PI, TAU = PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), r2 = (v) => Math.round(v * 100) / 100, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _z = new THREE.Vector3(0, 0, 1), _d = new THREE.Vector3();
/** Most of them at once in one picture. */
const CAP = { orange: 60, apple: 60, lemon: 60, melon: 12, cord: 60, rope: 60, wire: 24, stream: 40, grain: 90, feather: 40, toywheel: 12, drop: 460, splash: 90, bead: 420, brolly: 40, brolly2: 40, brolly3: 40, brolly4: 40, shaft: 150, cone: 6, roll: 20, beaker: 9, door: 6, star: 24, ball: 4, goal: 4, wheelpost: 4, wheeldisc: 4, pointer: 4, bananas: 4, peel: 14 }, FLAT = new Set(['grain', 'feather', 'drop', 'splash', 'bead', 'cord', 'rope', 'wire', 'pea', 'stream']);

/** A weight on a spring. */
export class Spring { constructor(k, c, x = 0) { this.k = k; this.c = c; this.x = x; this.v = 0; } step(to, dt) { const n = Math.max(1, Math.ceil(dt / .016)), h = Math.min(dt, .08) / n; for (let i = 0; i < n; i++) { this.v += ((to - this.x) * this.k - this.v * this.c) * h; this.x += this.v * h; } return this.x; } }
/** A rope that hangs, swings and lies on the ground. a: where it is held; b: the other end, or null when nobody holds it. */
export class Rope {
  constructor(n, len) { this.n = n; this.len = len; this.P = Array.from({ length: n }, () => ({ x: 0, y: 0, z: 0, u: 0, v: 0, w: 0 })); this.on = false; }
  step(a, b, dt, t, wind = .5) {
    const P = this.P, n = this.n, L = this.len / (n - 1), e = b || a; if (!this.on || Math.hypot(P[0].x - a.x, P[0].z - a.z) > 3) { this.on = true; P.forEach((p, i) => { const k = i / (n - 1); p.x = p.u = a.x + (e.x - a.x) * k; p.y = p.v = a.y + (e.y - a.y) * k; p.z = p.w = a.z + (e.z - a.z) * k; }); }
    const h = Math.min(dt, .033), g = 9.8 * h * h; for (let i = 0; i < n; i++) { const p = P[i], x = p.x, y = p.y, z = p.z, f = .975; p.x += (x - p.u) * f + Math.sin(t * 1.9 + i * .7) * wind * h * h; p.y += (y - p.v) * f - g; p.z += (z - p.w) * f + Math.cos(t * 1.3 + i * .5) * wind * h * h; p.u = x; p.v = y; p.w = z; }
    for (let k = 0; k < 7; k++) { P[0].x = a.x; P[0].y = a.y; P[0].z = a.z; if (b) { const q = P[n - 1]; q.x = b.x; q.y = b.y; q.z = b.z; } for (let i = 1; i < n; i++) { const p = P[i - 1], q = P[i], dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, l = Math.hypot(dx, dy, dz) || 1e-6; if (l <= L && b) continue; const c = (l - L) / l * .5; p.x += dx * c; p.y += dy * c; p.z += dz * c; q.x -= dx * c; q.y -= dy * c; q.z -= dz * c; } }
    for (const p of P) { const y = groundY(p.x, p.z) + .012; if (p.y < y) { p.y = y; p.u += (p.x - p.u) * .5; p.w += (p.z - p.w) * .5; } } if (b) { P[n - 1].x = b.x; P[n - 1].y = b.y; P[n - 1].z = b.z; } P[0].x = a.x; P[0].y = a.y; P[0].z = a.z;
  }
  draw(G, kind, r) { for (let i = 1; i < this.n; i++) { const a = this.P[i - 1], b = this.P[i]; G.line(kind, a.x, a.y, a.z, b.x, b.y, b.z, r); } }
}

export class Things {
  constructor(ctx, play) {
    this.ctx = ctx; this.play = play; this.group = new THREE.Group(); this.group.name = 'things'; ctx.scene.add(this.group); this.piles = {}; this.list = []; this.t = 0; this.ride = null; this.rival = null; this.stunned = 0; this.self = { self: true, id: 'me', px: 0, py: 0, pz: 0, yaw: 0, speed: 0, s: 'h' }; this.all = []; this.close = []; this.kinds = [...STANDING, ...GOING, ...FUN].map((K) => new K(this)); this.by = Object.fromEntries(this.kinds.map((k) => [k.type, k])); this.bad = new Set(); this.on = false; this.dares = new Dares(this);
  }
  get low() { return !!this.ctx.low; }
  get cam() { return this.play.camera.position; }

  // ───────────── drawing ─────────────
  pile(kind) { let p = this.piles[kind]; if (p) return p; const b = new Builder(); MODEL[kind](b); const cap = CAP[kind] || 6, m = new THREE.InstancedMesh(b.geometry(), this.ctx.paintMat, cap); m.name = 'thing-' + kind; m.frustumCulled = false; m.count = 0; m.visible = false; m.castShadow = !FLAT.has(kind); m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.group.add(m); return this.piles[kind] = { m, n: 0, cap }; }
  putM(kind, M) { const p = this.pile(kind); if (p.n < p.cap) M.toArray(p.m.instanceMatrix.array, p.n++ * 16); }
  put(kind, x, y, z, ry = 0, rx = 0, rz = 0, sx = 1, sy = sx, sz = sx) { this.putM(kind, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz))); }
  putQ(kind, x, y, z, q, s = 1) { this.putM(kind, _m.compose(_p.set(x, y, z), _q.set(q[0], q[1], q[2], q[3]), _s.set(s, s, s))); }
  /** From a to b, r thick. */
  line(kind, ax, ay, az, bx, by, bz, r) { _d.set(bx - ax, by - ay, bz - az); const l = _d.length(); if (l < 1e-5) return; _q.setFromUnitVectors(_z, _d.divideScalar(l)); this.putM(kind, _m.compose(_p.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2), _q, _s.set(r, r, l + r))); }
  /** A drop, drawn out along its way: half its length h, thickness r. */
  dash(kind, x, y, z, dx, dy, dz, r, h) { _d.set(dx, dy, dz); const l = _d.length(); if (l < 1e-5) return; _q.setFromUnitVectors(_z, _d.divideScalar(l)); this.putM(kind, _m.compose(_p.set(x, y, z), _q, _s.set(r, r, h))); }
  /** A frame in the street, to put things into: place(x, y, z, yaw, pitch, roll) and then in(kind, x, y, z, ...). */
  frame(x, y, z, ry = 0, rx = 0, rz = 0) { return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1)); }
  inside(F, kind, x, y, z, ry = 0, rx = 0, rz = 0, s = 1, sy = s, sz = s) { this.putM(kind, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(s, sy, sz)).premultiply(F)); }
  far(o, d) { const c = this.cam; return Math.hypot(o.x - c.x, o.z - c.z) > d; }

  // ───────────── who is there ─────────────
  /** Everybody who plays, as bodies: { px, py, pz, yaw, speed, self }. */
  players() { const L = this.all; L.length = 0; const R = this.rival; if (R) { if (R.s === 'h') L.push(R.me); for (const f of R.foes.values()) if (f.s === 'h' && !f.gone) L.push(f); } else { L.push(this.self); for (const f of this.play.friends.values()) if (f.g && f.s === 'h' && this.play.same(f)) L.push(f); } return L; }
  get me() { return this.rival ? this.rival.me : this.self; }
  /** People of the crowd within r of a point. */
  crowd(x, z, r) { const L = this.close; L.length = 0; for (const w of this.play.all) if (w.x !== undefined && !w.self && !w.inCar && Math.abs(w.x - x) < r && Math.abs(w.z - z) < r) L.push(w); return L; }
  body(id) { const R = this.rival; return id === this.play.id ? this.me : R ? R.foes.get(id) : this.play.friends.get(id); }
  person(kind, x, z, yaw, clips, spot) { return this.spots.person(kind, x, z, yaw, clips, spot); }

  // ───────────── what the game knows how to do ─────────────
  sound(what, x, z, k = 1) { const p = this.play.player, d = Math.hypot(x - p.x, z - p.z) / k; if (d < 60) this.play.sound.thing(what, d, this.play.side(x, z)); }
  tell(s, sec = 2) { if (this.rival) this.rival.board.tell(s, sec); else this.play.tell(s, sec); }
  heat(d) { const R = this.rival; if (R && R.side === 2) R.heat = clamp(R.heat + d); }
  earn(n) { if (this.rival) this.rival.cash += n; else mine().earn(n); }
  pose(name, sec = 0) { const R = this.rival; if (R) { R.pose(name, this.t); if (sec) R.poseEnd = this.t + sec; } else if (sec) this.play.strike(name, sec); }
  /** On your feet in the street, and in the game. */
  get playing() { const R = this.rival; return (R ? R.phase === 'play' && R.s === 'h' && !R.over : this.play.mode === 'hunt' && !this.play.over) && !this.play.wheel.on; }
  gesture(k) { if (this.on && !this.rival?.shop.open) this.by.gest.make(k); }
  note(type, key, n) { this.dares.note(type, key, n); }
  /** What the hand can do with what it carries, wherever you are. */
  hand(at) { const a = this.on ? this.by.peels.hand(at) : null; if (a) a.icon = 'peels'; return a; }
  get folk() { return this.rival ? this.rival.folk : this.town ||= new Folk(this.play.walkers); }
  pay(n) { return this.rival ? this.rival.pay(n) : true; }
  cry(what, kind, x, z) { const p = this.play.player; this.play.sound.animal(what, kind, Math.hypot(x - p.x, z - p.z), this.play.side(x, z)); }
  bend(w, kind, x, z) { this.folk.bend(w, kind, this.t, x, z); }
  /** Your feet go from under you. */
  slip(word) { const P = this.play, p = P.player; if (this.t < this.stunned + 1.6 && this.t > this.stunned - 3) return false; this.stunned = this.t + .9; p.vx *= .35; p.vz *= .35; P.whip.r += Math.random() < .5 ? 1.5 : -1.5; P.whip.p += .8; P.jolt = Math.max(P.jolt, .7); if (this.rival) { this.rival.stun = .95; this.rival.pose('trip', this.t); this.rival.poseEnd = this.t + 1.1; this.heat(.2); } P.sound.smack('shove', 0, .7); if (word) this.tell(word, 1.4); return true; }
  /** Something is done here: at once on this screen, and told to the others. */
  do(o, what, ...a) { const T = r2(this.t); o.toy.happen(o, this.me, what, a, T); this.note(o.type, what); if (this.rival) this.rival.say(5000, o.id, what, ...a); else { const P = this.play; P.events.push({ at: performance.now() / 1000, e: [++P.n, 'toy', T, o.id, what, ...a] }); if (P.events.length > 8) P.events.shift(); } }
  heard(who, id, what, a, T) { const o = this.at(id); if (o?.toy && who) try { o.toy.happen(o, who, what, a, T); } catch (e) { this.oops(o.type, e); } }
  at(id) { return this.spots?.list[id]; }
  oops(k, e) { if (!this.bad.has(k)) { this.bad.add(k); console.error(`Things: ${k}.`, e); } }

  // ───────────── a round ─────────────
  /** D: { seed, span, mid, area, inside, take, add, stay, solid, walls, open, flat } from spots.js. */
  deal(spots, D, rival) { this.clear(); this.stunned = -9; this.spots = spots; this.rival = rival; this.seed = D.seed; this.t = D.t0 || 0; const K = { ...D, add: (toy, x, z, yaw, more) => this.add(D, toy, x, z, yaw, more) }; for (const k of this.kinds) try { k.list = []; k.deal(rng(D.seed ^ (k.type.charCodeAt(0) * 7919 + k.type.length * 131)), K); } catch (e) { this.oops(k.type, e); } this.dares.deal(D.seed, (type) => this.by[type]?.list.length > 0); this.on = true; }
  /** A new thing in the list everybody shares. */
  add(D, toy, x, z, yaw, more) { const o = D.add(toy.type, x, z, yaw, { toy, ...more }); toy.list.push(o); return o; }
  clear() { if (this.ride) this.leave(); for (const k of this.kinds) { try { k.clear?.(); } catch (e) { this.oops(k.type, e); } k.list = []; } for (const k in this.piles) { const p = this.piles[k]; p.n = p.m.count = 0; p.m.visible = false; } if (this.on && !this.rival) this.town?.close(); this.on = false; this.list = []; if (this.dares.el) this.dares.draw(false); if (this.play.beasts) this.play.beasts.guests.length = 0; }

  /** After the city's own things, before the crowd is drawn. */
  update(t, dt) {
    if (!this.on) return; this.t = t; const P = this.play, p = P.player; if (!this.rival) { const s = this.self; s.px = p.x; s.py = p.y; s.pz = p.z; s.yaw = p.yaw; s.speed = p.speed; } if (this.ride && (this.rival ? this.rival.s !== 'h' : P.mode !== 'hunt')) this.leave(); for (const f of this.players()) { const y = (f.g0 || f.g)?.y; if (y && f !== this.me) this.hears(f, y); } for (const k of this.kinds) if (k.list.length || k.always) try { k.update(t, Math.min(dt, .1)); } catch (e) { this.oops(k.type, e); }
    try { this.dares.draw(this.rival ? this.rival.phase === 'play' : P.mode === 'hunt' || P.mode === 'down'); } catch (e) { this.oops('dares', e); }
  }
  /** After the crowd was drawn: what hangs from hands, and then everything goes to the screen. */
  after(t, dt) {
    if (!this.on) return; for (const k of this.kinds) if (k.after && (k.list.length || k.always)) try { k.after(t, Math.min(dt, .1)); } catch (e) { this.oops(k.type, e); }
    for (const k in this.piles) { const { m, n } = this.piles[k], q = this.piles[k]; m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; } q.n = 0; }
  }

  // ───────────── being carried along ─────────────
  board(o) { this.ride = o; this.note(o.type, 'board'); const p = this.play.player; p.vx = p.vz = p.speed = 0; if (this.rival) { this.rival.inside = o; o.at0 = this.t; } }
  /** Every frame for whoever rides: moves the player, and the eyes when it wants to. */
  carry(t, dt) { const o = this.ride, p = this.play.player; if (!o) return; try { o.toy.move?.(o, t, dt, p, p.want(this.w ||= { r: 0, f: 0, run: false })); } catch (e) { this.oops(o.type, e); this.leave(); } }
  view(C, t, dt) { const o = this.ride; return !!o?.toy.view?.(o, C, t, dt); }
  /** The eyes of whoever rides in the first person. */
  eyes(C, p, up = 1.66) { C.position.set(p.x, p.y + up, p.z); C.rotation.set(p.pitch, p.yaw, 0); C.updateMatrixWorld(); }
  leave() { const o = this.ride; if (!o) return; this.ride = null; if (this.rival?.inside === o) this.rival.inside = null; try { o.toy.off?.(o); } catch (e) { this.oops(o.type, e); } }

  // ───────────── outside a match: prompt and button ─────────────
  /** { label, run } of what the hand can do, or null. */
  seek() {
    if (!this.on || this.rival) return null; const p = this.play.player, at = (label, run, o = {}) => ({ label, run, ...o }); if (this.ride) return Object.assign(this.ride.toy.riding?.(this.ride, at, this.t) || at('Get off', () => this.leave()), { icon: 'out' }); let best = null, d0 = 9;
    for (const k of this.kinds) for (const o of k.list) { const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < o.r && d < d0 && !(o.wait > this.t)) { const a = k.use(o, at, null, this.t); if (a) { a.icon = k.type; best = a; d0 = d; } } } return best || this.hand(at);
  }
  /** What somebody who rides looks like to the others when there are no rivals: [out of sight, clip or '']. */
  shown() { const o = this.ride; return [o?.hide ? 1 : 0, o?.type === 'toy' ? 'phone' : o?.type === 'music' && o.playing && !o.still ? 'dance' : '']; }
  /** Small numbers for the others, a few times a second: where the toy car is that somebody steers. */
  state() { const o = this.ride; return o?.toy.state ? [o.id, ...o.toy.state(o)] : null; }
  hears(who, a) { const o = a && this.at(a[0]); if (o?.toy?.told) o.toy.told(o, who, a); }

  // ───────────── animals of our own ─────────────
  animal(kind, seed, size, coat = null) { const B = this.play.beasts; if (!B) return null; const M = B.species(kind), r = rng(Math.floor(seed * 9973) + 3), [c0, n] = M.names[coat] || Object.values(M.names)[Math.floor(r() * Object.keys(M.names).length)]; return { M, s: size, coat: c0 + Math.floor(r() * n), seed: r(), clip: '', phase: 0, clip2: null, phase2: 0, mix: 0, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, d: 0 }; }
  /** One moment of an animal: v = metres a second, for the legs. */
  show(a, clip, dt, v = 0, rate = 1) {
    const C = a.M.baked.clips; if (!C[clip]) clip = 'stand'; if (a.clip !== clip) { a.clip2 = a.clip || null; a.phase2 = a.phase; a.mix = a.clip2 ? 1 : 0; a.clip = clip; a.phase = C[clip].once ? 0 : a.seed; } const c = C[clip], c2 = a.clip2 && C[a.clip2]; a.phase += c.travel ? dt * v / (c.travel * a.s) : dt * rate / c.dur; if (c2) { a.phase2 += c2.once ? 0 : dt / c2.dur; a.mix = Math.max(0, a.mix - dt / .22); if (!a.mix) a.clip2 = null; } this.play.beasts.guests.push(a);
  }
}
export { clamp, r2, turn, TAU, PI };
