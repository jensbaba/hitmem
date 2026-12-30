// THINGS THAT GO SOMEWHERE: the balloon, the wardrobe, the toy car, the cradle on its ropes, the scooter.
// The balloon and the wardrobe go up and down one block by the clock, the same for everybody. Whoever steers something sends where it is (state), and says when they get on and off.
import * as THREE from 'three';
import { Builder } from '../kit.js';
import { groundY, BOUNDS } from '../layout.js';
import { PEOPLE } from '../people.js';
import { F } from '../versus/foe.js';
import { Rope, Spring } from './index.js';
import { TIED, fish } from './models.js';
import { PI, TAU, Thing, clamp, dice, grip, lerp, smooth, spot, turn } from './standing.js';

const UP = -9e3, _a = {}, _v = new THREE.Vector3(), hand = new THREE.Matrix4();
/** The longest free stretch of pavement between two side streets: [z0, z1]. */
const stretch = (q, D) => { let L = []; const h = D.span / 2; for (let k = -3; k < 3; k++) { const a = Math.max(k * 80 + 13, D.mid - h + 4), b = Math.min(k * 80 + 67, D.mid + h - 4); if (b - a > 20) L.push([a, b]); } if (!L.length) return null; const most = Math.max(...L.map((s) => s[1] - s[0])); L = L.filter((s) => s[1] - s[0] > most * .8); return L[Math.floor(q() * L.length)]; };
/** Somebody who is where update() puts him: w.m = { x, y, z, yaw, clip, ph, clip2, ph2, mix }. */
const hired = (kind, o, id) => { if (!PEOPLE[kind]) kind = kind.startsWith('w') ? 'woman' : 'man'; const w = { person: kind, spot: { ...o, id: o.id + id }, x: o.x, z: o.z, m: { x: o.x, y: .15, z: o.z, yaw: 0, clip: 'stand2', ph: 0, clip2: null, ph2: 0, mix: 0 }, do() {}, at(t, q) { const m = this.m, C = PEOPLE[kind].clips; q.x = m.x; q.y = m.y; q.z = m.z; q.yaw = m.yaw; q.pin = true; q.clip = C[m.clip] ? m.clip : 'stand2'; q.phase = m.ph; if (m.mix > .01 && C[m.clip2]) { q.clip2 = m.clip2; q.phase2 = m.ph2; q.mix = m.mix; } } }; return w; };
const stride = (w, clip) => PEOPLE[w.person].clips[clip]?.stride || 1.3;

// ═════════════════════════ THE BALLOON ═════════════════════════
const PACE = .82, ROUNDS = 5.4, POST = [[-.98, 1.15], [.98, 1.15], [-.98, -.75], [.98, -.75], [0, -1.95]]; // where they walk, in its own space; TIED belongs to them in the same order, mirrored
const TIE = [TIED[1], TIED[0], TIED[3], TIED[2], TIED[4]];
class Balloon extends Thing {
  type = 'balloon'; name = 'Balloon'; lane = 0;
  deal(q, D) {
    const s = stretch(q, D); D.lane = this.lane = q() < .5 ? -10.4 : 10.35; if (!s || s[1] - s[0] < 14) return; const o = D.add(this, this.lane, s[0], 0, { r: 1.5, z0: s[0], len: s[1] - s[0], off: q() * 100, who: null, ropes: TIE.map((_, i) => new Rope(i === 4 ? 10 : 8, i === 4 ? 3.5 : 2.95)), crew: [], bend: new Spring(9, 2.2), roll: new Spring(14, 2.4), pull: new Spring(30, 4), yaw1: 0, cx: 0, cz: 0, cy: 4.6 }); o.x0 = this.lane; o.t0 = D.t0;
    for (let i = 0; i < 4; i++) { const w = hired(['man#5', 'woman#6', 'woman#9', 'man#12'][i], o, 40 + i), left = i % 2 === 0; w.m.i = i; w.grasp = (t, G) => { const m = w.m, a = Math.sin(m.yaw), c = Math.cos(m.yaw), y = m.y + 1.38 + Math.sin(t * 1.1 + i * 2) * .05 + o.pull.x * .10, side = left ? .10 : -.10; grip(left ? G.l : G.r, m.x + a * .26 + c * side, y, m.z + c * .26 - a * side, .96); grip(left ? G.r : G.l, m.x + a * .30 + c * side * .4, y - .24, m.z + c * .30 - a * side * .4, .92); }; o.crew.push(w); D.actors.push(w); }
    if (!this.mesh) { const b = new Builder(); fish(b); const g = b.geometry(); this.base = g.attributes.position.array.slice(); g.attributes.position.setUsage(THREE.DynamicDrawUsage); this.mesh = new THREE.Mesh(g, this.H.ctx.paintMat); this.mesh.name = 'thing-fish'; this.mesh.castShadow = true; this.mesh.frustumCulled = false; this.mesh.rotation.order = 'YXZ'; this.H.group.add(this.mesh); } this.mesh.visible = false;
  }
  clear() { if (this.mesh) this.mesh.visible = false; for (const o of this.list) if (o.who) this.free(o); }
  /** Where the middle of it is, and which way it looks. */
  where(o, t, out) { const u = Math.max(0, t - o.t0) + o.off, leg = o.len / PACE + ROUNDS, n = Math.floor(u / leg), v = u - n * leg, k = clamp(v * PACE / o.len), up = n % 2 === 0; out.z = o.z0 + (up ? k : 1 - k) * o.len; out.x = o.x0 + Math.sin(u * .11) * .22; const w = smooth((v - o.len / PACE) / ROUNDS); out.yaw = (up ? 0 : PI) + w * PI; out.go = v < o.len / PACE; return out; }
  use(o, at) { return o.who ? null : at('Take the rope', () => { this.H.board(o); this.H.do(o, 'in'); }); }
  riding(o, at) { return at('Let go', () => this.H.leave()); }
  off(o) { const p = this.H.play.player; p.vx = p.vz = p.speed = 0; this.H.do(o, 'out'); }
  happen(o, who, what) { if (what === 'in') { o.who = who; o.pull.v += 1.6; if (!who.grasp || who.grasp.rain) { who.grasp = (t, G, q) => { const a = Math.sin(q.yaw), c = Math.cos(q.yaw), y = q.y + 1.40 + Math.sin(t * 1.2) * .05 + o.pull.x * .12; grip(G.r, q.x + a * .28 - c * .06, y, q.z + c * .28 + a * .06, .96); grip(G.l, q.x + a * .32 - c * .02, y - .25, q.z + c * .32 + a * .02, .92); }; who.grasp.rope = o; } } else if (what === 'out' && o.who === who) this.free(o); }
  free(o) { if (o.who?.grasp?.rope === o) o.who.grasp = null; o.who = null; }
  move(o, t, dt, p) { const H = this.H, w = this.slot(o, 4, _a), dx = w.x - p.x, dz = w.z - p.z, k = 1 - Math.exp(-dt * 7), ox = p.x, oz = p.z; p.x += dx * k; p.z += dz * k; const v = Math.hypot(p.x - ox, p.z - oz) / Math.max(dt, .004); p.y += (groundY(p.x, p.z) - p.y) * (1 - Math.exp(-dt * 12)); p.speed += (Math.min(2, v) - p.speed) * (1 - Math.exp(-dt * 6)); if (H.rival && v > .15) H.rival.turnTo = Math.atan2(p.x - ox, p.z - oz) + PI; p.bob += p.speed * dt * 2.1; }
  view(o, C, t) { if (this.H.rival?.side === 2) return false; const p = this.H.play.player; this.H.eyes(C, p, 1.66 + Math.sin(p.bob) * .018); void t; return true; }
  slot(o, i, out) { const s = Math.sin(o.yaw1), c = Math.cos(o.yaw1), [x, z] = POST[i]; out.x = o.cx + c * x + s * z; out.z = o.cz - s * x + c * z; return out; }
  /** Bends one point of the skin: the tail swings, the body follows a turn, the fins beat. */
  soft(o, t, x, y, z, out) {
    const T = clamp((.45 - z) / 2.5), tail = T * Math.sqrt(T), b = o.bend.x, breath = 1 + Math.sin(t * 1.15) * .010; let X = x * breath, Y = y * breath, Z = z; X += Math.sin(z * 1.45 + t * 1.9) * .20 * tail + b * (z < .3 ? (.3 - z) * (.3 - z) * .15 : (z - .3) * (z - .3) * .06) + Math.sin(z * 3.1 - t * 2.7 + y * 2) * .008; if (z < -.9) X += Math.sin(t * 1.9 - 1.1 + y * .9) * .10 * (-.9 - z); if (y < -.12 && Math.abs(x) > .60 && z < .62 && z > -.2) { const f = Math.abs(x) - .60; Y += Math.sin(t * 1.6 + (x > 0 ? 0 : 1.1)) * .55 * f; Z -= Math.cos(t * 1.6 + (x > 0 ? 0 : 1.1)) * .22 * f; } if (y > .72) X += Math.sin(t * 2.2 + z * 2.4) * .07 * (y - .72) * 2.5; out.x = X; out.y = Y; out.z = Z; return out;
  }
  update(t, dt) {
    const H = this.H, o = this.list[0]; if (!o) return; if (o.who && (o.who.s !== 'h' || o.who !== H.me && Math.hypot(o.who.px - o.x, o.who.pz - o.z) > 6 && t > (o.lost ||= t + 3))) this.free(o); const W = this.where(o, t, _a), first = !o.set, yaw = W.yaw, e = 1 - Math.exp(-dt * 1.5), was = o.yaw1; o.set = true; const cx = W.x, cz = W.z; o.yaw1 = yaw; o.cx = cx; o.cz = cz; const rate = first ? 0 : turn(was, yaw) / Math.max(dt, .004); o.bend.step(clamp(rate, -1, 1) * 1.1 + Math.sin(t * .37) * .16, dt); o.roll.step(clamp(rate, -1, 1) * .30 + Math.sin(t * .8 + 1) * .035, dt); o.pull.step(Math.sin(t * .53) * .5 + Math.sin(t * 1.7) * .25, dt); o.lag = first ? yaw : o.lag + turn(o.lag, yaw) * e;
    const far = H.far(o, 95), gx = Math.sin(t * .31) * .28 + Math.sin(t * .83) * .10, gz = Math.sin(t * .27 + 2) * .30; o.fx = cx + gx; o.fz = cz + gz; o.fy = o.y + 4.62 + Math.sin(t * .67) * .17 + Math.sin(t * 1.53) * .05 - o.pull.x * .05; const m = this.mesh; m.visible = !far; const s4 = this.slot(o, 4, {}); o.x = s4.x; o.z = s4.z;
    for (const w of o.crew) { const g = w.m, s = this.slot(o, g.i, _a), wob = Math.sin(t * .6 + g.i * 1.9) * .10, tx = s.x + wob * Math.cos(yaw), tz = s.z + Math.sin(t * .43 + g.i) * .12, dx = tx - g.x, dz = tz - g.z, d = first ? 0 : Math.hypot(dx, dz); const v = d / Math.max(dt, .004); g.x = tx; g.z = tz; g.y += (groundY(tx, tz) - g.y) * (first ? 1 : 1 - Math.exp(-dt * 12)); g.v = (g.v || 0) + (Math.min(2, v) - (g.v || 0)) * (1 - Math.exp(-dt * 5)); const dir = g.v > .25 && d > 1e-5 ? Math.atan2(dx, dz) : yaw; g.yaw = first ? yaw : g.yaw + turn(g.yaw, dir) * (1 - Math.exp(-dt * 3.2)); g.clip = 'walkEasy'; g.ph += d / stride(w, 'walkEasy'); g.clip2 = 'stand2'; g.ph2 = t / 8 + g.i * .3; g.mix = 1 - smooth(g.v / .5); }
    if (far) return; m.position.set(o.fx, o.fy, o.fz); m.rotation.set(Math.sin(t * .49) * .055 - o.pull.x * .03, o.lag, o.roll.x); m.updateMatrixWorld(); const P = m.geometry.attributes.position, A = P.array, B = this.base, q = _v; if (!H.far(o, 55) || (this.odd = !this.odd)) { for (let i = 0; i < A.length; i += 3) { this.soft(o, t, B[i], B[i + 1], B[i + 2], q); A[i] = q.x; A[i + 1] = q.y; A[i + 2] = q.z; } P.needsUpdate = true; }
  }
  after(t, dt) {
    const H = this.H, o = this.list[0]; if (!o || H.far(o, 70)) return; const a = this.ta ||= new THREE.Vector3(), b = this.tb ||= { x: 0, y: 0, z: 0 }; for (let i = 0; i < 5; i++) { const T = TIE[i]; this.soft(o, t, T[0], T[1], T[2], a); a.applyMatrix4(this.mesh.matrixWorld); const w = i < 4 ? o.crew[i] : o.who, r = o.ropes[i]; let held = false; if (w) { if (w.self && !H.rival) { const p = H.play.player, s = Math.sin(p.yaw), c = Math.cos(p.yaw); b.x = p.x + c * .14 - s * .34; b.y = p.y + 1.36; b.z = p.z - s * .14 - c * .34; held = true; } else if (H.play.crowd.bone(w, i < 4 && i % 2 === 0 ? 'lHand' : 'rHand', hand)) { const m = hand.elements; b.x = m[12] - m[4] * .055; b.y = m[13] - m[5] * .055; b.z = m[14] - m[6] * .055; held = true; } } if (i < 4 && !held) { const s = w.m; b.x = s.x; b.y = s.y + 1.35; b.z = s.z; held = true; } r.step(a, held ? b : null, dt, t, 1.6); r.draw(H, 'rope', .0095); }
  }
}

// ═════════════════════════ THE WARDROBE ═════════════════════════
const HAUL = 18, REST = 7, SLOW = .70;
class Movers extends Thing {
  type = 'movers'; name = 'Wardrobe';
  deal(q, D) {
    const s = stretch(q, D); if (!s) return; const x = (D.lane || 1) < 0 ? 10.7 : -11.2, o = D.add(this, x, s[0], PI / 2 * (x < 0 ? 1 : -1), { r: 1.85, hide: true, x0: x, z0: s[0] + 1.5, len: s[1] - s[0] - 3, t0: D.t0, off: q() * 200, who: null, open: UP, roll: new Spring(60, 3.2), nod: new Spring(70, 4), l: new Spring(75, 5.5), r2: new Spring(68, 5), lift: 0, d: null, crew: [] });
    for (let i = 0; i < 2; i++) { const w = hired(['man#9', 'man#14'][i], o, 60 + i); w.m.side = i ? 1 : -1; w.m.k = 0; w.grasp = (t, G) => { const s = Math.sin(o.yaw), c = Math.cos(o.yaw), k = smooth(w.m.k); if (k < .01) return; for (const h of [1, -1]) { const lx = w.m.side * .645, lz = h * .235, y = o.y + o.lift + .60 + o.roll.x * h * .2, f = w.m.side * h; grip(f > 0 ? G.r : G.l, o.x + c * lx + s * lz, y, o.z - s * lx + c * lz, k); } }; o.crew.push(w); D.actors.push(w); }
  }
  /** Metres carried so far, and 0..1 how much it is off the ground. */
  way(o, t) { const u = Math.max(0, t - o.t0) + o.off, n = Math.floor(u / (HAUL + REST)), v = u - n * (HAUL + REST), a = 1.1, W = HAUL - 2 * a, k = clamp(v - a, 0, W), ease = k < 1 ? k * k / 2 : k > W - 1 ? W - 1 - (W - k) ** 2 / 2 : k - .5, one = (W - 1) * SLOW, d = n * one + ease * SLOW; return { d, lift: smooth(v / a) * smooth((HAUL - v) / a), v, on: k > 0 && k < W }; }
  use(o, at, run, t) {
    const H = this.H; if (H.rival && !run) return t < o.open + 5 ? null : at('Open it', () => H.do(o, 'open'), { sec: .35 }); if (o.who || t < o.open + 3) return null;
    return at('Climb in', () => { H.board(o); if (H.rival) { H.rival.flags |= F.hidden; H.rival.cam.on = false; } H.do(o, 'in'); }, { sec: .45 });
  }
  riding(o, at) { return at('Climb out', () => this.H.leave()); }
  off(o) { const H = this.H, p = H.play.player; if (H.rival) { H.rival.flags &= ~F.hidden; H.rival.cam.on = false; H.rival.cool.set(o.id, H.t + 2.5); } spot(o, 0, .95, _a); H.ctx.collide.resolve(_a, .34); p.place(_a.x, _a.z, p.yaw); H.do(o, 'out'); }
  happen(o, who, what, a, T) {
    const H = this.H; if (what === 'in') { o.who = who; o.roll.v += 1.1; o.nod.v += .5; o.creak = T; H.sound('lid', o.x, o.z); o.l.v += 5; o.r2.v += 4; } else if (what === 'out') { if (o.who === who) o.who = null; o.roll.v -= 1; o.l.v += 9; o.r2.v += 7; o.swing = T; H.sound('lid', o.x, o.z); } else if (what === 'open') { o.open = T; H.sound('creak', o.x, o.z); if (who === H.me) H.tell(o.who ? 'Somebody is in there' : 'Empty', 1.8); if (H.ride === o) { H.leave(); const R = H.rival; if (R) { R.stun = 1.1; R.heat = 1; } H.play.pain = .5; H.tell('Found you'); } }
  }
  move(o, t, dt, p) { p.x = o.x; p.z = o.z; p.y = groundY(o.x, o.z); p.speed = 0; }
  view(o, C) { const H = this.H; if (H.rival?.side === 2) return false; const p = H.play.player, s = Math.sin(o.yaw), c = Math.cos(o.yaw); C.position.set(o.x + s * .34, o.y + o.lift + 1.48 + o.nod.x * .3, o.z + c * .34); C.rotation.set(p.pitch, p.yaw, o.roll.x * .6); C.updateMatrixWorld(); return true; }
  update(t, dt) {
    const H = this.H, o = this.list[0]; if (!o) return; if (o.who && o.who.s !== 'h') o.who = null; const W = this.way(o, t), n = Math.floor(W.d / o.len), k = W.d - n * o.len, z = o.z0 + (n % 2 ? o.len - k : k), dir = n % 2 ? -1 : 1, gone = o.d === null ? 0 : W.d - o.d; o.d = W.d; o.x = o.x0 + Math.sin(W.d * .4) * .10; o.z = z; const g = groundY(o.x, o.z); o.y += (g - o.y) * (1 - Math.exp(-dt * 12)); const full = !!o.who, down = o.lift > .02 && W.lift * .17 <= .02; o.lift = W.lift * (full ? .135 : .17); if (down) { o.roll.v += .5; o.nod.v -= .5; o.l.v += 1.2; H.sound('thud', o.x, o.z); }
    const step = o.crew[0].m.ph * TAU; o.roll.step(W.on ? Math.sin(step) * (full ? .042 : .018) : full ? Math.sin(t * 2.3) * Math.max(0, Math.sin(t * .37)) * .012 : 0, dt); o.nod.step((W.on ? dir * .030 + Math.sin(step * 2) * (full ? .014 : .006) : 0), dt); const wide = t - o.open < 2.2 && t >= o.open || t - (o.swing ?? UP) < .35 ? 1.95 : full ? .05 + Math.max(0, Math.sin(t * 1.3)) * .05 : 0, shut = (S, w) => { S.step(w, dt); if (S.x < 0) { S.x = 0; S.v = Math.abs(S.v) > .8 ? -S.v * .32 : 0; } if (S.x > 2.2) { S.x = 2.2; S.v *= -.3; } }; shut(o.l, wide); shut(o.r2, wide * .92);
    for (const w of o.crew) { const m = w.m; spot(o, m.side * 1.03, 0, _a); m.x = _a.x + Math.sin(t * .9 + m.side) * .01; m.z = _a.z; m.y += (groundY(m.x, m.z) - m.y) * (1 - Math.exp(-dt * 12)); const lx = m.side * Math.cos(o.yaw), lz = -m.side * Math.sin(o.yaw); m.yaw = Math.atan2(-lx, -lz); const fwd = Math.cos(m.yaw) * dir > 0 ? 1 : -1; m.ph += fwd * gone / (stride(w, 'walkHeavy') * .82); m.k = clamp(m.k + (W.v < HAUL ? 3 : -2.5) * dt); const resting = W.v > HAUL + .3, wait = m.side > 0 ? 'c_winded' : full && W.v < HAUL + 4 ? 'a_huff' : 'neckRoll'; m.clip = 'walkHeavy'; m.clip2 = resting ? wait : 'stand2'; m.ph2 = resting ? clamp((W.v - HAUL - .3) / PEOPLE[w.person].clips[wait].dur) : t / 9 + m.side; const go = W.on ? 1 : 0; m.mix += ((1 - go) - m.mix) * (1 - Math.exp(-dt * 7)); }
    if (H.far(o, 85)) return; const F0 = this.F0 ||= new THREE.Matrix4(); F0.compose(_v.set(o.x, o.y + o.lift, o.z), Q.setFromEuler(E.set(o.roll.x, o.yaw, o.nod.x)), ONE); H.putM('wardrobe', F0); H.inside(F0, 'door', -.578, .13, .272, -o.l.x); this.right ||= new THREE.Matrix4(); H.inside(F0, 'door', .578, .13, .272, PI + o.r2.x, 0, 0, 1, 1, -1);
  }
}
const Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), ONE = new THREE.Vector3(1, 1, 1);

// ═════════════════════════ THE TOY CAR ═════════════════════════
const CELL = 30;
class Toy extends Thing {
  type = 'toy'; name = 'Toy car'; calm = -.06;
  deal(q, D) { D.take(D.walls, D.area > 2 ? 2 : 1, 80, 1.7, ([x, z, yaw]) => { const o = D.add(this, x + Math.sin(yaw) * .1, z + Math.cos(yaw) * .1, yaw, { r: 1.6, who: null, T: UP, done: UP, c: null, saw: 0, bump: 0 }); this.home(o); D.solid((C) => C.box(o.x, o.z, .5, .34, yaw)); }); }
  home(o) { spot(o, -.05, 0, _a); o.c = { x: _a.x, y: o.y + .062, z: _a.z, yaw: o.yaw + PI / 2 - .3, v: 0, vy: 0, w: 0, roll: new Spring(140, 9), pitch: new Spring(150, 8), spin: 0, steer: 0, tx: _a.x, tz: _a.z, tyaw: 0, tv: 0, whip: new Spring(60, 2.2), was: 0 }; }
  use(o, at, run, t) { return o.who || t < o.done + 14 ? null : at('Drive the toy car', () => { this.H.board(o); o.T = t; const p = this.H.play.player; if (this.H.rival) this.H.rival.turnTo = Math.atan2(p.x - o.x, p.z - o.z); this.H.pose('phone'); this.H.do(o, 'in'); }, { sec: .3, pose: 'c_pickUp' }); }
  riding(o, at) { return at('Put it down', () => this.H.leave(), { left: () => clamp(1 - (this.H.t - o.T) / CELL) }); }
  off(o) { this.H.pose(''); this.H.play.player.pitch = .02; if (this.H.rival) this.H.rival.cam.on = false; this.H.do(o, 'out'); }
  happen(o, who, what, a, T) { const c = o.c; if (what === 'in') { o.who = who; o.T = T; spot(o, .62, .30, _a); c.x = c.tx = _a.x; c.z = c.tz = _a.z; c.y = groundY(c.x, c.z) + .3; c.yaw = c.tyaw = o.yaw + .75; c.eye = c.yaw; c.v = c.vy = 0; this.H.sound('ready', o.x, o.z); } else if (what === 'out') { o.who = null; o.done = T; } }
  state(o) { const c = o.c; return [r2(c.x), r2(c.z), r2(turn(0, c.yaw)), r2(c.v)]; }
  told(o, who, a) { const c = o.c; if (o.who !== who || who === this.H.me) return; c.tx = a[1]; c.tz = a[2]; c.tyaw = a[3]; c.tv = a[4]; c.live = this.H.t; }
  move(o, t, dt, p, w) {
    const H = this.H, c = o.c, C = H.ctx.collide; p.speed = 0; if (t > o.T + CELL) { H.tell('The battery is empty'); H.leave(); return; } if (H.rival && H.rival.s !== 'h') return;
    const top = w.run ? 6.4 : 4.6, n = Math.max(1, Math.ceil(dt / .02)), h = dt / n; for (let i = 0; i < n; i++) { const on = c.y < groundY(c.x, c.z) + .01; c.steer += (w.r - c.steer) * (1 - Math.exp(-h * 9)); if (on) { const a = w.f * (w.f * c.v < 0 ? 13 : 7.5); c.v += a * h; c.v *= Math.exp(-h * (w.f ? .5 : 1.7)); c.v = clamp(c.v, -2.4, top); c.w += (-c.steer * clamp(c.v * 1.5, -3.2, 3.2) - c.w) * (1 - Math.exp(-h * 10)); } c.yaw += c.w * h; const x = c.x + Math.sin(c.yaw) * c.v * h, z = c.z + Math.cos(c.yaw) * c.v * h, g0 = groundY(c.x, c.z), g = groundY(x, z), fx = x + Math.sin(c.yaw) * .13 * Math.sign(c.v), fz = z + Math.cos(c.yaw) * .13 * Math.sign(c.v); if (C.hit(fx, fz, .07) || Math.abs(x) > 66 || Math.abs(z) > 230) { if (Math.abs(c.v) > 1) { H.sound('thud', c.x, c.z); c.pitch.v += c.v * .5; } c.v *= -.38; continue; } if (g > g0 + .02) { if (Math.abs(c.v) > 1.2) { c.vy = 1.2; c.y = g + .004; c.pitch.v -= 4; c.v *= .82; } else { c.v *= -.3; continue; } } c.x = x; c.z = z; }
    for (const q of H.crowd(c.x, c.z, .45)) if (Math.hypot(q.x - c.x, q.z - c.z) < .34 && t > o.bump) { o.bump = t + .8; c.v *= -.35; c.w += 3; H.bend(q, dice(q.no || 1, Math.floor(t)) < .6 ? 'hop' : 'look', c.x, c.z); H.sound('thud', c.x, c.z); }
    this.air(c, dt); if (t > o.saw) { const L = H.rival ? H.rival.quarryFor(H.me).map((f) => ({ x: f.px, z: f.pz, y: f.py })) : [H.play.quarry?.()].filter(Boolean); for (const q of L) { const dx = q.x - c.x, dz = q.z - c.z, d = Math.hypot(dx, dz); if (d < 15 && (dx * Math.sin(c.yaw) + dz * Math.cos(c.yaw)) / d > .55 && C.sweep(c.x, c.z, q.x, q.z, .05) > .97) { o.saw = t + 5; H.play.setMark(4, q.x, q.z, null, '#d8392b', 6); H.play.sound.mark(0); H.tell('There', 1.4); break; } } }
  }
  air(c, dt) { const g = groundY(c.x, c.z); c.vy -= 9.8 * dt; c.y += c.vy * dt; if (c.y < g) { if (c.vy < -.8) { c.pitch.v += c.vy * .9; c.vy *= -.28; } else c.vy = 0; c.y = g; } }
  view(o, C, t, dt) { const c = o.c, H = this.H; c.eye ??= c.yaw; c.eye += turn(c.eye, c.yaw) * (1 - Math.exp(-dt * 4.2)); const s = Math.sin(c.eye), k = Math.cos(c.eye), far = 1.25 * H.ctx.collide.sweep(c.x, c.z, c.x - s * 1.25, c.z - k * 1.25, .06), x = c.x - s * far, z = c.z - k * far; C.position.set(x, Math.max(groundY(x, z), c.y) + .52, z); C.rotation.set(-.16, c.eye + PI, -c.roll.x * .25); C.updateMatrixWorld(); void t; return true; }
  update(t, dt) {
    const H = this.H, p = H.play.player; for (const o of this.list) {
      const c = o.c; if (o.who && o.who.s !== 'h') { o.who = null; o.done = t; } if (o.who && o.who !== H.me) { const k = 1 - Math.exp(-dt * 11), x = c.x, z = c.z; c.x += (c.tx - c.x) * k; c.z += (c.tz - c.z) * k; const dy = turn(c.yaw, c.tyaw) * k; c.yaw += dy; c.w += (dy / Math.max(dt, .004) - c.w) * .3; c.v += (c.tv - c.v) * k; this.air(c, dt); if (groundY(c.x, c.z) > groundY(x, z) + .02) c.vy = 1.1; if (!H.ride && !H.play.wheel.on && Math.abs(c.v) > 2 && p.speed > 2.6 && Math.hypot(p.x - c.x, p.z - c.z) < .42) H.slip('A toy car'); if (t > (o.whir || 0)) { o.whir = t + .5; H.sound('whir', c.x, c.z, .5); } } else if (!o.who) { c.v *= Math.exp(-dt * 3); c.w *= Math.exp(-dt * 5); if (t > o.done + 13 && o.T > UP) { this.home(o); o.T = UP; } if (o.T > UP) this.air(c, dt); } else if (t > (o.whir || 0)) { o.whir = t + .5; H.sound('whir', p.x, p.z, .8); }
      if (H.far(o, 60) && H.far(c, 60)) continue; H.put('toybox', o.x, o.y, o.z, o.yaw); const acc = (c.v - c.was) / Math.max(dt, .004); c.was = c.v; c.roll.step(clamp(c.w * c.v * .018, -.2, .2), dt); c.pitch.step(clamp(-acc * .009, -.12, .12) - clamp(c.vy * .05, -.2, .25), dt); c.whip.step(clamp(-acc * .05 + c.w * .02, -.6, .6), dt); c.spin += c.v * dt / .036; const F0 = this.F0 ||= new THREE.Matrix4(); F0.compose(_v.set(c.x, c.y + .004, c.z), Q.setFromEuler(E.set(c.pitch.x, c.yaw, c.roll.x)), ONE); H.inside(F0, 'toy', 0, 0, 0); for (const [x, z] of [[-.072, .10], [.072, .10], [-.072, -.10], [.072, -.10]]) H.inside(F0, 'toywheel', x, .036, z, z > 0 ? -c.steer * .45 : 0, c.spin); H.inside(F0, 'aerial', .045, .09, -.12, 0, -.12 + c.whip.x + Math.sin(t * 23) * .02 * Math.min(1, Math.abs(c.v)), c.roll.x * .8, .34);
    }
  }
}
const r2 = (v) => Math.round(v * 100) / 100;

// ═════════════════════════ THE CRADLE ═════════════════════════
/** Fronts with nothing in the way: [wall x, z, metres free]. Measured against the built street. */
const FRONTS = [[-15, 144.2, 14.6], [-15, 97.4, 14.6], [-15, 36.9, 14.6], [-15, 10.9, 14.6], [-15, 174, 13.6], [-15, 66.8, 10.9], [-15, 50.5, 10.9], [-15, -171.9, 14.6], [-15, -183.6, 13], [-15, -195, 13], [-15, -217.4, 13], [15, -68.1, 14.6], [15, -105.1, 14.6], [15, -94.7, 14.6], [15, -46, 10.9], [15, -178.7, 9.9]], OUT = 1.40;
class Cradle extends Thing {
  type = 'cradle'; name = 'Cradle'; calm = .02;
  deal(q, D) { const L = FRONTS.filter((f) => D.inside(f[1], 4) && !D.used.some((u) => Math.hypot(u[0] - f[0] * .92, u[1] - f[1]) < u[2] + 1.6)); for (let i = 0; i < (D.area > 2 ? 3 : 1) && L.length; i++) { const f = L.splice(Math.floor(q() * L.length), 1)[0]; for (let j = L.length - 1; j >= 0; j--) if (Math.abs(L[j][1] - f[1]) < 40) L.splice(j, 1); const yaw = f[0] < 0 ? PI / 2 : -PI / 2, x = f[0] + Math.sign(-f[0]) * OUT, o = D.add(this, x, f[1], yaw, { r: 1.9, top: f[2], max: f[2] - 2.6, h: 4, v: 0, who: null, call: UP, left: UP, sx: new Spring(7, .9), sz: new Spring(8, 1), tip: new Spring(34, 3), want: null, wipe: 0 }); D.used.push([x, f[1], 1.6]); const w = o.man = hired('man#13', o, 80); w.grasp = (t, G) => { const k = o.wipe; if (k < .02) return; const s = Math.sin(o.yaw), c = Math.cos(o.yaw), R = this.rod(o, t), m = w.m; grip(G.r, m.x + c * R.bx + s * -.36, m.y + R.by, m.z - s * R.bx + c * -.36, k); grip(G.l, m.x + c * (R.bx * .5 + .05) + s * -.24, m.y + R.by - .16, m.z - s * (R.bx * .5 + .05) + c * -.24, k * .9); }; D.actors.push(w); } }
  /** The squeegee: long strokes from side to side, one below the other. */
  rod(o, t) { const u = t * .62 + o.id, row = Math.floor(u) % 5, f = u % 1, side = Math.floor(u) % 2 ? -1 : 1, e = smooth(clamp(f * 1.25)), x = side * lerp(-.52, .52, e), y = 1.98 - row * .20 - smooth((f - .8) * 5) * .20; return { x, y, bx: x * .42 - .08, by: lerp(1.30, y, .30), tilt: -side * Math.sin(e * PI) * .5 }; }
  auto(o, t) { const u = t / 19 + dice(o.id) * 7, n = Math.floor(u), h = (i) => 3.4 + dice(i, o.id) * (o.max - 3.4); return lerp(h(n - 1), h(n), smooth((u - n) * 2.6)); }
  use(o, at, run, t) { if (o.who) return null; return o.h < .30 ? at('Step on', () => { const H = this.H; H.board(o); if (H.rival) { H.rival.cam.on = false; H.rival.turnTo = o.yaw + PI; } o.want = 0; H.do(o, 'in'); }, { sec: .2 }) : t < o.call + 9 ? null : at('Call it down', () => this.H.do(o, 'call')); }
  riding(o, at) { return o.h < .30 ? at('Step off', () => this.H.leave()) : at(o.down ? 'Stay here' : 'Go down', () => { o.down = !o.down; }); }
  off(o) { const H = this.H, p = H.play.player; o.down = false; spot(o, .35, .72, _a); H.ctx.collide.resolve(_a, .34); p.place(_a.x, _a.z, p.yaw); if (H.rival) H.rival.cam.on = false; H.do(o, 'out'); }
  happen(o, who, what, a, T) { const H = this.H; if (what === 'call') { o.call = T; H.sound('winch', o.x, o.z); } else if (what === 'in') { o.who = who; o.call = UP; o.tip.v += .7; o.sx.v += .3; H.sound('thud', o.x, o.z); } else if (what === 'out' && o.who === who) { o.who = null; o.left = T; } }
  state(o) { return [r2(o.h), r2(o.v)]; }
  told(o, who, a) { if (o.who === who && who !== this.H.me) o.sent = a[1]; }
  move(o, t, dt, p, w) { const f = o.down ? -1 : Math.abs(w.f) > .2 ? w.f : 0; if (w.f > .2) o.down = false; o.pull = f; spot(o, .38 + o.sx.x * .9, 0, _a); p.x = _a.x + Math.sin(o.yaw) * o.sz.x; p.z = _a.z + Math.cos(o.yaw) * o.sz.x; p.y = o.y + o.h + .055; p.speed = 0; if (o.down && o.h < .02) o.down = false; }
  view(o, C) { const H = this.H; if (H.rival?.side === 2) return false; H.eyes(C, H.play.player, 1.64); C.rotation.z = o.tip.x * .8; C.updateMatrixWorld(); return true; }
  update(t, dt) {
    const H = this.H; for (const o of this.list) {
      if (o.who && o.who.s !== 'h') { o.who = null; o.left = t; } let target, top = 1.5; if (o.who === H.me) { target = clamp(o.h + (o.pull || 0) * 3, 0, o.max); top = 1.9; } else if (o.who) { target = o.sent ?? o.h; top = 2.4; } else { target = t - o.call < 13 || t - o.left < 4 ? 0 : this.auto(o, t); top = t - o.call < 13 ? 2.3 : 1.1; } const v = clamp((target - o.h) * 2.2, -top, top), acc = clamp(v - o.v, -2.6 * dt, 2.6 * dt); o.v += acc; o.h = clamp(o.h + o.v * dt, 0, o.max); if (o.h <= 0 && o.v < 0) { if (o.v < -.3) { o.tip.v += .35; H.sound('thud', o.x, o.z); } o.v = 0; }
      const loose = clamp(o.h / 3), len = clamp((o.top - o.h) / 12, .25, 1), gust = Math.sin(t * .61 + o.id) * .5 + Math.sin(t * 1.43) * .3; o.sx.step(gust * .07 * loose * len, dt); o.sz.step(Math.abs(Math.sin(t * .47 + o.id * 2)) * .09 * loose * len, dt); o.tip.step((o.who ? -.020 : 0) + (o.man ? .012 : 0) * loose + Math.sin(t * .9) * .010 * loose - acc / Math.max(dt, .004) * .006, dt); if (o.h < .02) { o.sx.x *= .9; o.sz.x *= .9; o.tip.x *= .92; } if (Math.abs(o.v) > .35 && t > (o.hum || 0)) { o.hum = t + .8; H.sound('winch', o.x, o.z, .8); }
      const s = Math.sin(o.yaw), c = Math.cos(o.yaw), cx = o.x + c * o.sx.x + s * o.sz.x, cz = o.z - s * o.sx.x + c * o.sz.x, y = o.y + o.h, m = o.man.m; o.wipe += ((Math.abs(o.v) < .1 && o.h > 2 ? 1 : 0) - o.wipe) * (1 - Math.exp(-dt * 3)); const R = this.rod(o, t), back = 1 - o.wipe; m.x = cx + c * (-.62 + R.x * .10 * o.wipe); m.z = cz - s * (-.62 + R.x * .10 * o.wipe); m.y = y + .055 + Math.sin(o.tip.x) * .62; m.yaw = o.yaw + PI - back * 1.1; m.clip = Math.abs(o.v) > .1 ? 'stand4' : 'look2'; m.ph = t / 8; o.hum ||= 0;
      if (H.far(o, 100)) continue; const F0 = this.F0 ||= new THREE.Matrix4(); F0.compose(_v.set(cx, y, cz), Q.setFromEuler(E.set(o.sz.x * .3, o.yaw, o.tip.x)), ONE); H.putM('cradle', F0); H.put('beam', o.x, o.y + o.top, o.z, o.yaw); for (const x of [-1.10, 1.10]) { _v.set(x, 1.32, 0).applyMatrix4(F0); H.line('wire', _v.x, _v.y, _v.z, o.x + c * x, o.y + o.top - .10, o.z - s * x, .0075); }
      if (o.wipe > .03) { const gz = -OUT + .09 - o.sz.x, X = -.62 + R.x * .9, gx = cx + c * X + s * gz, gzz = cz - s * X + c * gz, gy = y + .055 + R.y, k = smooth(o.wipe); H.line('wire', lerp(m.x, gx, .16) + s * 0, m.y + R.by - .08, lerp(m.z, gzz, .16), lerp(m.x + s * -.5, gx, k), lerp(m.y + 1.3, gy, k), lerp(m.z + c * -.5, gzz, k), .012); if (k > .9) H.put('wiper', gx, gy, gzz, o.yaw, 0, R.tilt); }
    }
  }
}

// ═════════════════════════ THE SCOOTER ═════════════════════════
class Scooter extends Thing {
  type = 'scooter'; name = 'Scooter'; calm = 0;
  deal(q, D) { D.take(D.open, D.area > 2 ? 5 : 2, 38, 1.2, ([x, z]) => { const yaw = q() * TAU; D.add(this, x, z, yaw, { r: 1.45, who: null, hd: yaw, v: 0, w: 0, steer: 0, lean: new Spring(70, 9, .13), roll: 0, kick: 0, push: 0, sy: 0, bump: 0, gy: 0 }); }); }
  use(o, at) { const H = this.H; return o.who ? null : at('Ride the scooter', () => { const p = H.play.player; o.hd = p.yaw + PI; o.v = Math.hypot(p.vx, p.vz) * .7; H.board(o); H.do(o, 'in'); }, { sec: .15 }); }
  riding(o, at) { return at('Get off', () => this.H.leave()); }
  off(o) { const H = this.H, p = H.play.player, s = Math.sin(o.hd), c = Math.cos(o.hd); p.vx = s * o.v * .6; p.vz = c * o.v * .6; H.do(o, 'out', r2(p.x + c * .45), r2(p.z - s * .45), r2(turn(0, o.hd))); }
  happen(o, who, what, a) { const H = this.H; if (what === 'in') { o.who = who; o.who.ride = (t, q, C) => this.pose(o, t, q, C); if (!who.grasp || who.grasp.rain) { who.grasp = (t, G, q) => this.hold(o, t, G, q); who.grasp.bar = o; } H.sound('ready', o.x, o.z); } else if (what === 'out') { this.loose(o); o.x = a[0]; o.z = a[1]; o.hd = a[2]; o.v = 0; o.y = groundY(o.x, o.z); o.lean.v += 1.4; H.sound('thud', o.x, o.z); } }
  loose(o) { const w = o.who; if (!w) return; w.ride = null; if (w.grasp?.bar === o) w.grasp = null; o.who = null; }
  clear() { for (const o of this.list) this.loose(o); }
  state(o) { return [r2(o.v), r2(o.steer), r2(o.push)]; }
  told(o, who, a) { if (o.who === who && who !== this.H.me) { o.tv = a[1]; o.ts = a[2]; o.tp = a[3]; } }
  move(o, t, dt, p, w) {
    const H = this.H, C = H.ctx.collide, to = p.yaw + PI - w.r * .75, d = turn(o.hd, to), lim = 3.0 - Math.min(1.5, o.v * .2), rate = clamp(d * 5, -lim, lim); o.w += (rate - o.w) * (1 - Math.exp(-dt * 9)); o.hd += o.w * dt * clamp(.25 + o.v * .5); o.steer += (clamp(o.w * .22, -.5, .5) - o.steer) * (1 - Math.exp(-dt * 12)); const top = w.run ? 7.0 : 4.6, going = w.f > .15 && o.v < top; o.push += ((going ? 1 : 0) - o.push) * (1 - Math.exp(-dt * 7)); if (o.push > .05) { const was = o.kick; o.kick += dt * (1.15 + o.v * .09); const f = o.kick % 1; if (going && f < .42) o.v += dt * (w.run ? 6.2 : 4.6) * Math.sin(f / .42 * PI); if (Math.floor(was) !== Math.floor(o.kick)) H.play.sound.thing('sole'); } o.v -= dt * (w.f < -.2 ? 6.5 : .28 + o.v * .06 + (o.v > top ? 2 : 0)); o.v = Math.max(0, o.v);
    const s = Math.sin(o.hd), c = Math.cos(o.hd), q = this.q ||= { x: 0, z: 0 }, n = Math.max(1, Math.ceil(dt / .025)); for (let i = 0; i < n; i++) { q.x = p.x + s * o.v * dt / n; q.z = p.z + c * o.v * dt / n; const x = q.x, z = q.z; for (const m of p.movers) m(t, q, .32); C.resolve(q, .32); q.x = clamp(q.x, BOUNDS.xMin, BOUNDS.xMax); q.z = clamp(q.z, BOUNDS.zMin, BOUNDS.zMax); const push = ((q.x - x) * -s + (q.z - z) * -c) * n / Math.max(dt, .004); if (push > 2.2 && o.v > 3) { o.v *= .2; H.play.sound.smack('shove', 0, .6); H.leave(); H.slip('Into the wall'); return; } if (push > .3) o.v = Math.max(.4, o.v - push * .8); if (p.ok(q.x, q.z)) { p.x = q.x; p.z = q.z; } else { o.v *= .5; break; } }
    if (o.v > 1.6 && t > o.bump) for (const b of H.crowd(p.x + s * .45, p.z + c * .45, .6)) if (Math.hypot(b.x - p.x - s * .4, b.z - p.z - c * .4) < .5) { o.bump = t + .9; o.v *= .45; H.bend(b, o.v > 1.6 ? 'hop' : 'shout', p.x, p.z); H.play.sound.smack('shove', 0, .4); H.heat(.12); o.lean.v += 1.5; break; }
    const g = groundY(p.x, p.z), dy = g - p.y; p.y += dy * (1 - Math.exp(-dt * (dy > 0 ? 16 : 11))); if (Math.abs(dy) > .08 && t > (o.kerb || 0)) { o.kerb = t + .4; o.lean.v += 1; H.play.sound.thing('thud', 4); H.play.jolt = Math.max(H.play.jolt, .3); } p.speed = o.v; if (H.rival) { H.rival.turnTo = o.hd + PI; H.rival.me.yaw = o.hd + PI; H.heat(dt * (o.v > 3 ? .15 : .10)); }
  }
  view(o, C, t) { if (this.H.rival?.side === 2) return false; const H = this.H, p = H.play.player; H.eyes(C, p, 1.52 + Math.sin(o.kick * TAU) * .022 * o.push); C.position.x += Math.sin(p.yaw) * .48; C.position.z += Math.cos(p.yaw) * .48; C.rotation.x -= .10; C.rotation.z = -o.lean.x * .55; C.updateMatrixWorld(); void t; return true; }
  /** The body on it: upright, and a little lower with every push. */
  pose(o, t, q, C) { q.y += .108 - (Math.sin(clamp((o.kick % 1) / .42) * PI) * .055) * o.push; q.clip = C.stand2 ? 'stand2' : 'stand'; q.phase = t / 9; q.clip2 = null; q.mix = 0; q.lean = o.lean.x; q.gaze = null; q.gazeK = 0; }
  hold(o, t, G, q) {
    const s = Math.sin(q.yaw), c = Math.cos(q.yaw), y0 = groundY(q.x, q.z), tip = Math.sin(o.lean.x), to = (g, x, y, z, k = 1) => { x -= y * tip; grip(g, q.x + c * x + s * z, y0 + y, q.z - s * x + c * z, k); }, st = o.steer, bz = .30, f = o.kick % 1, k = o.push; to(G.l, .235 * Math.cos(st), 1.045, bz - .235 * Math.sin(st), .98); to(G.r, -.235 * Math.cos(st), 1.045, bz + .235 * Math.sin(st), .98); to(G.lf, .03, .205, .09); const swing = f < .42 ? lerp(.16, -.46, smooth(f / .42)) : lerp(-.46, .16, smooth((f - .42) / .58)), up = f < .42 ? .092 : .092 + Math.sin((f - .42) / .58 * PI) * .17; to(G.rf, lerp(-.035, -.17, k), lerp(.205, up, k), lerp(-.15, swing, k)); G.palm = DOWN;
  }
  update(t, dt) {
    const H = this.H; for (const o of this.list) {
      const w = o.who; if (w && w.s !== 'h') { this.loose(o); o.lean.v += 2; } let x = o.x, z = o.z, y = o.y; if (o.who) { if (w !== H.me) { const k = 1 - Math.exp(-dt * 9); o.v += ((o.tv ?? w.speed) - o.v) * k; o.steer += ((o.ts || 0) - o.steer) * k; o.push += ((o.tp ?? .5) - o.push) * k; o.kick += dt * (1.15 + o.v * .09) * (o.push > .05 ? 1 : 0); o.hd = w.yaw + PI; } if (w === H.me) { const p = H.play.player; x = p.x; z = p.z; } else { x = w.px; z = w.pz; } if (!H.rival && w === H.me) { x += Math.sin(o.hd) * .02; } const g = groundY(x, z); o.gy = o.gy ? o.gy + (g - o.gy) * (1 - Math.exp(-dt * 18)) : g; y = o.gy; o.x = x; o.z = z; o.y = y; o.roll += o.v * dt / .098; } else { o.gy = 0; o.v = 0; o.steer += (.42 - o.steer) * (1 - Math.exp(-dt * 6)); o.push = 0; }
      o.lean.step(o.who ? clamp(-o.steer * o.v * .07, -.15, .15) + Math.sin(o.kick * TAU) * .02 * o.push : .15, dt); if (H.far(o, 70)) continue; const F0 = this.F0 ||= new THREE.Matrix4(); F0.compose(_v.set(x, y, z), Q.setFromEuler(E.set(0, o.hd, o.lean.x)), ONE); H.inside(F0, 'deck', 0, 0, -.06); H.inside(F0, 'bar', 0, 0, .296, o.steer); H.inside(F0, 'roll', 0, .098, .296 + .022, o.steer, o.roll); H.inside(F0, 'roll', 0, .098, -.42, 0, o.roll);
    }
  }
}
const DOWN = [0, -1, 0];

export const GOING = [Balloon, Movers, Toy, Cradle, Scooter];
