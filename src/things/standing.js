// THINGS THAT STAY WHERE THEY ARE: the fruit stand, three cups, the dog, the column, the seed, the rain, the music and the water.
// How each of them answers is counted from the moment somebody did something (T), so every screen shows the same; only what rolls, hangs and flutters is worked out here for itself.
import * as THREE from 'three';
import { rng } from '../kit.js';
import { groundY, isRoad } from '../layout.js';
import { PEOPLE } from '../people.js';
import { walkGrid } from '../paths.js';
import { HYDRANTS } from '../city/props.js';
import { F } from '../versus/foe.js';
import { Rope, Spring } from './index.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, smooth = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); }, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), dice = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }, r2 = (v) => Math.round(v * 100) / 100;
/** A point of the thing's own space, in the street. */
export const spot = (o, x, z, out = {}) => { const s = Math.sin(o.yaw), k = Math.cos(o.yaw); out.x = o.x + k * x + s * z; out.z = o.z - s * x + k * z; return out; };
export const grip = (g, x, y, z, k = 1) => { g.k = k; g.x = x; g.y = y; g.z = z; };
/** Which way it looks: to the avenue when there is pavement to stand on, else the other way. */
const front = (x, z, d = 1.9) => [PI / 2, -PI / 2].sort((a, b) => (x < 0 ? b - a : a - b)).find((a) => groundY(x + Math.sin(a) * d, z) > .1 && !isRoad(x + Math.sin(a) * d, z)) ?? (x < 0 ? -PI / 2 : PI / 2);
const _a = {}, UP = -9e3, DOWN = [0, -1, 0];

export class Thing {
  constructor(H) { this.H = H; this.list = []; }
  deal() {} use() { return null; } happen() {} update() {}
}

// ═════════════════════════ FRUIT ═════════════════════════
class Stall extends Thing {
  type = 'stall'; name = 'Fruit';
  deal(q, D) {
    D.take(D.open.filter(([x, z]) => D.H.ctx.collide.clearBox(x, z, 2.5, 2.4, front(x, z), .05)), D.area > 2 ? 2 : 1, 80, 2.3, ([x, z]) => {
      const yaw = front(x, z), o = D.add(this, x, z, yaw, { r: 1.95, tipAt: UP, a: new Spring(120, 8, .40), fruit: [], hit: new Set() }); D.solid((C) => C.box(x, z, 1.96, .92, yaw)); spot(o, 0, -.86, _a); o.man = D.person('man#6', _a.x, _a.z, yaw, ['stand2', 'a_count', 'foldArms', 'look2', 'stand4'], o); D.actors.push(o.man);
      for (let c = 0; c < 4; c++) for (let l = 0; l < (c === 3 ? 1 : D.H.low ? 1 : 2); l++) for (let j = 0; j < (c === 3 ? 3 : 6 - l); j++) for (let i = 0; i < (c === 3 ? 1 + (j & 1) : 3 - l); i++) { const R = [.047, .044, .036, .118][c], w = c === 3 ? .24 : .118; o.fruit.push({ k: ['orange', 'apple', 'lemon', 'melon'][c], r: R, hx: -.66 + c * .44 + (i - ((c === 3 ? 1 + (j & 1) : 3 - l) - 1) / 2) * w * (c === 3 ? .70 : 1) + (q() - .5) * .016, hy: R + l * R * 1.45 - .004, hz: c === 3 ? .17 + j * .235 : .095 + (j + l * .5) * .122 + (q() - .5) * .012, late: (c === 3 ? .16 : .05) + (5 - j) * .045 + q() * .28 + l * -.03, e: q(), x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, q: [0, 0, 0, 1], off: false, rest: 0, grow: 1 }); const f = o.fruit.at(-1), A = q() * TAU, B = q() * TAU, g = q(); f.q = [Math.sqrt(1 - g) * Math.sin(A), Math.sqrt(1 - g) * Math.cos(A), Math.sqrt(g) * Math.sin(B), Math.sqrt(g) * Math.cos(B)]; }
    });
  }
  use(o, at) { return this.H.t < o.tipAt + 54 ? null : at('Tip it over', () => { this.H.do(o, 'tip'); this.H.heat(.28); }, { sec: .35, pose: 'c_shove' }); }
  happen(o, who, what, a, T) { if (what !== 'tip') return; o.tipAt = T; o.hit.clear(); this.H.sound('crate', o.x, o.z); o.man.do('startle', T + .1, 1); o.scold = T + 1.2; for (const w of this.H.crowd(o.x, o.z, 6)) if (Math.hypot(w.x - o.x, w.z - o.z) < 5 && dice(w.no || 0, T) < .7) this.H.bend(w, 'look', o.x, o.z); }
  update(t, dt) {
    const H = this.H; for (const o of this.list) {
      if (H.far(o, 62)) continue; const u = t - o.tipAt, tipped = u >= 0 && u < 47, sn = Math.sin(o.yaw), cs = Math.cos(o.yaw); if (o.scold && t > o.scold) { o.scold = 0; o.man.do('angryArms', t, 2.6); }
      const a = o.a.step(!tipped ? .40 : u < 1.5 ? 1.28 : 1.02, dt), F0 = o.F ||= H.frame(o.x, o.y, o.z, o.yaw); H.putM('stall', F0); H.inside(F0, 'tray', 0, 1.08, -.38, 0, a); const ca = Math.cos(a), sa = Math.sin(a), awake = u >= 0 && u < 50, n = Math.max(1, Math.ceil(dt / .02)), h = Math.min(dt, .1) / n;
      for (const f of o.fruit) {
        if (!f.off) { const g = f.grow = Math.min(1, f.grow + (tipped ? 0 : dt * 2.6)); if (awake && tipped && u > f.late && u < 40) { f.off = true; f.rest = 0; const lz = -.38 + f.hz * ca + f.hy * sa, ly = 1.08 - f.hz * sa + f.hy * ca, v = .9 + f.e * 1.3, sx = (dice(f.e * 991) - .5) * 1.7 + f.hx * .35, out = v * ca + .75 + dice(f.e * 77) * .7; f.x = o.x + cs * f.hx + sn * lz; f.z = o.z - sn * f.hx + cs * lz; f.y = o.y + ly; f.vx = cs * sx + sn * out; f.vz = -sn * sx + cs * out; f.vy = -v * sa * .35 + dice(f.e * 313) * .9; } else if (g > 0) { const k = g < 1 ? g * (1 + Math.sin(g * PI) * .35) : 1, lz = -.38 + f.hz * ca + f.hy * sa, ly = 1.08 - f.hz * sa + f.hy * ca; H.putQ(f.k, o.x + cs * f.hx + sn * lz, o.y + ly, o.z - sn * f.hx + cs * lz, f.q, k); continue; } else continue; }
        const gone = u - 40 - f.e * 5; if (gone > 0 || u < 0) { f.grow = Math.max(0, 1 - gone * 3); if (f.grow <= 0 || u < 0) { f.off = false; f.grow = u < 0 ? 1 : -f.e * 1.6 - Math.max(0, 47 - u) * 2.6; continue; } }
        for (let i = 0; i < n && f.rest < .5; i++) this.roll(f, h, o); H.putQ(f.k, f.x, f.y, f.z, f.q, f.grow);
      }
      if (awake && u < 45) { if (u < 14) this.apart(o.fruit); this.feet(o, t); }
    }
  }
  /** One fruit, one small step: falls, bounces, rolls, stops at a kerb or a wall. */
  roll(f, h, o) {
    const C = this.H.ctx.collide; f.vy -= 9.8 * h; let x = f.x + f.vx * h, z = f.z + f.vz * h, y = f.y + f.vy * h; const g0 = groundY(f.x, f.z), g = groundY(x, z) + f.r; if (y < g - .05 && g0 + f.r < g - .05) { f.vx *= -.4; f.vz *= -.4; x = f.x; z = f.z; } const G = groundY(x, z) + f.r;
    if (y <= G) { y = G; const hard = -f.vy; if (hard > .5) { f.vy = hard * (f.k === 'melon' ? .18 : .40); f.vx += (dice(f.e, hard) - .5) * hard * .22; f.vz += (dice(hard, f.e) - .5) * hard * .22; if (hard > 1.6 && f.e < .35) this.H.sound('thud', x, z, .6); } else f.vy = 0; const v = Math.hypot(f.vx, f.vz), stop = (f.k === 'lemon' ? .95 : .52) * h, k = v > stop ? 1 - stop / v : 0; f.vx *= k; f.vz *= k; if (f.k === 'lemon' && v > .1) { const w = .9 * h * Math.sin(f.e * 9 + x * 5); const a = f.vx; f.vx -= f.vz * w; f.vz += a * w; } if (v < .02 && !f.vy) f.rest += h; }
    if (Math.hypot(x - o.x, z - o.z) > 1.35 || y < .75) { _a.x = x; _a.z = z; if (C.hit(x, z, f.r)) { C.resolve(_a, f.r); const nx = _a.x - x, nz = _a.z - z, l = Math.hypot(nx, nz); if (l > 1e-5) { const d = (f.vx * nx + f.vz * nz) / l; if (d < 0) { f.vx -= nx / l * d * 1.45; f.vz -= nz / l * d * 1.45; } x = _a.x; z = _a.z; } } }
    const dx = x - f.x, dz = z - f.z, l = Math.hypot(dx, dz); if (l > 1e-5) { const a = Math.min(1.2, l / f.r) / 2, s = Math.sin(a), c = Math.cos(a), ax = dz / l * s, az = -dx / l * s, [X, Y, Z, W] = f.q; f.q[0] = c * X + ax * W - az * Y; f.q[1] = c * Y + az * X - ax * Z; f.q[2] = c * Z + az * W + ax * Y; f.q[3] = c * W - ax * X - az * Z; const m = Math.hypot(...f.q); for (let i = 0; i < 4; i++) f.q[i] /= m; } f.x = x; f.y = y; f.z = z;
  }
  /** None inside another. */
  apart(L) { for (let i = 0; i < L.length; i++) { const a = L[i]; if (!a.off) continue; for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (!b.off || a.rest > .5 && b.rest > .5) continue; const R = a.r + b.r, dx = b.x - a.x; if (dx > R || dx < -R) continue; const dz = b.z - a.z; if (dz > R || dz < -R) continue; const dy = b.y - a.y, d = dx * dx + dy * dy + dz * dz; if (d >= R * R || d < 1e-8) continue; const l = Math.sqrt(d), p = (R - l) * .5 / l, q = b.r > .1 ? .15 : a.r > .1 ? .85 : .5; a.x -= dx * p * 2 * (1 - q); a.z -= dz * p * 2 * (1 - q); b.x += dx * p * 2 * q; b.z += dz * p * 2 * q; const v = ((b.vx - a.vx) * dx + (b.vz - a.vz) * dz) / d; if (v < 0) { a.vx += dx * v * .8 * (1 - q); a.vz += dz * v * .8 * (1 - q); b.vx -= dx * v * .8 * q; b.vz -= dz * v * .8 * q; } if (Math.abs(v) > .4) a.rest = b.rest = 0; } } }
  /** Shoes: a walker nudges it away, a runner slips on it. */
  feet(o, t) {
    const H = this.H, kick = (f, x, z, vx, vz, s) => { const dx = f.x - x, dz = f.z - z, l = Math.hypot(dx, dz) || 1; f.rest = 0; f.vx = vx * s + dx / l * (.4 + s * .5); f.vz = vz * s + dz / l * (.4 + s * .5); f.vy = Math.max(f.vy, .35 * s); }, p = H.play.player;
    for (const w of H.crowd(o.x, o.z, 9)) { const yaw = w.body?.face ?? 0, v = w.body?.v || 1.2; for (const f of o.fruit) if (f.off && f.y < .4 && Math.abs(f.x - w.x) < .26 && Math.abs(f.z - w.z) < .26) { kick(f, w.x, w.z, Math.sin(yaw) * v, Math.cos(yaw) * v, .8 + f.e * .6); if (!o.hit.has(w)) { o.hit.add(w); if (dice(w.no || 1, o.id) < .42) H.bend(w, dice(w.no || 1, 5) < .5 ? 'slid' : 'trips', f.x, f.z); } } }
    if (!H.ride && !H.play.wheel.on) for (const f of o.fruit) if (f.off && f.y < p.y + .35 && Math.abs(f.x - p.x) < .30 && Math.abs(f.z - p.z) < .30) { const v = Math.hypot(p.vx, p.vz); kick(f, p.x, p.z, p.vx, p.vz, v > 3 ? 1.2 : .8); if (v > 3 && f.y < p.y + .16 && H.slip('Fruit')) H.do(o, 'slip'); } void t;
  }
}

// ═════════════════════════ THREE CUPS ═════════════════════════
const FELT = .843, SLOT = [-.23, 0, .23];
class Cups extends Thing {
  type = 'cups'; name = 'Three cups';
  deal(q, D) {
    D.take(D.open.filter(([x, z]) => D.H.ctx.collide.clearBox(x, z, 1.7, 2.6, front(x, z), .05)), D.area > 2 ? 2 : 1, 70, 2, ([x, z]) => {
      const yaw = front(x, z), o = D.add(this, x, z, yaw, { r: 1.75, game: null, lift: [new Spring(170, 15), new Spring(170, 15), new Spring(170, 15)], hands: { l: [.26, FELT + .03, -.17], r: [-.26, FELT + .03, -.17] }, S: [{}, {}, {}], hover: -1 }); D.solid((C) => C.box(x, z, 1.02, .54, yaw)); spot(o, 0, -.56, _a); const m = o.man = D.person('man#13', _a.x, _a.z, yaw, ['stand2', 'look2', 'stand4', 'look3'], o); m.grasp = (t, G) => { const s = Math.sin(yaw), k = Math.cos(yaw); for (const h of ['l', 'r']) { const p = o.hands[h]; grip(G[h], x + k * p[0] + s * p[2], o.y + p[1], z - s * p[0] + k * p[2], .97); } G.palm = DOWN; }; D.actors.push(m); spot(o, .98, .72, _a); D.actors.push(D.person('woman#4', _a.x, _a.z, yaw + PI + .7, ['foldArms', 'look2', 'stand3', 'listen'], { ...o, id: o.id + 77 }));
    });
  }
  /** The order of the swaps of one game. */
  plan(seed) { const r = rng(seed + 11), L = [], N = 6 + Math.floor(r() * 3); let at = 1.25, was = -1; for (let i = 0; i < N; i++) { let p = Math.floor(r() * 3); if (p === was) p = (p + 1) % 3; was = p; const sec = lerp(.50, .27, i / (N - 1)) * (.92 + r() * .16); L.push({ p: [[0, 1], [1, 2], [0, 2]][p], at, sec, way: r() < .5 ? 1 : -1 }); at += sec + .045; } return { L, end: at, pea: Math.floor(r() * 3) }; }
  /** Where every cup is, u seconds into a plan: S[cup] = { x, z, v }. Returns the swap that is on. */
  stand(P, u, S) { const slot = [0, 1, 2]; let now = null; for (let c = 0; c < 3; c++) { S[c].z = 0; S[c].v = 0; } for (const m of P.L) { if (u < m.at) break; const a = slot.indexOf(m.p[0]), b = slot.indexOf(m.p[1]), k = (u - m.at) / m.sec; if (k >= 1) { slot[a] = m.p[1]; slot[b] = m.p[0]; continue; } const e = smooth(k), A = SLOT[m.p[0]], B = SLOT[m.p[1]], w = Math.abs(B - A); S[a].on = S[b].on = true; S[a].x = lerp(A, B, .5 - Math.cos(e * PI) / 2); S[b].x = lerp(B, A, .5 - Math.cos(e * PI) / 2); S[a].z = Math.sin(e * PI) * m.way * (.055 + w * .16); S[b].z = -S[a].z; S[a].v = Math.sin(k * PI) / m.sec; S[b].v = -S[a].v; now = { a, b, m, k }; for (let c = 0; c < 3; c++) if (c !== a && c !== b) S[c].x = SLOT[slot[c]]; return now; } for (let c = 0; c < 3; c++) S[c].x = SLOT[slot[c]]; return null; }
  use(o, at, run, t) {
    const H = this.H, g = o.game; if (!g) return at('Find the pea', () => { if (H.pay(10)) H.do(o, 'bet', 1 + Math.floor(Math.random() * 9999)); }, { price: H.rival ? 10 : 0 }); if (g.who !== H.me) return null; const u = t - g.T; if (u < g.P.end + .1 || g.pick !== null || o.hover < 0) return null; return at('This cup', () => H.do(o, 'pick', o.hover));
  }
  happen(o, who, what, a, T) {
    const H = this.H; if (what === 'bet') { o.game = { T, who, P: this.plan(a[0] | 0), pick: null, at: 0 }; H.sound('cash', o.x, o.z); } else if (what === 'pick' && o.game) { const g = o.game; g.pick = clamp(a[0] | 0, 0, 2); g.at = T; const won = g.pick === g.P.pea; if (who === H.me) { H.sound(won ? 'open' : 'no', o.x, o.z); if (won) { if (H.rival) { H.earn(25); H.tell('Right. $25'); } else { const q = H.play.quarry?.(); if (q) { o.man.face = Math.atan2(q.x - o.man.x, q.z - o.man.z); o.man.faceTill = T + 4; o.show = T + 4; o.man.do('point', T + .4, 3.4); H.tell('Right. He points out where they went', 3.4); } else H.tell('Right'); H.earn(10); } } else H.tell('Empty'); } else if (won) H.sound('coin', o.x, o.z); }
  }
  update(t, dt) {
    const H = this.H; for (const o of this.list) {
      if (H.far(o, 45)) continue; let g = o.game; if (g && (g.pick !== null && t > g.at + 3.4 || t > g.T + g.P.end + 14 || t < g.T - 3 || g.pick === null && g.who === H.me && Math.hypot(o.x - H.play.player.x, o.z - H.play.player.z) > 4.5)) g = o.game = null;
      const lazy = Math.floor(t / 11), P = g ? g.P : o.idle?.n === lazy ? o.idle.P : (o.idle = { n: lazy, P: this.slow(o.id * 53 + lazy) }).P, u = g ? t - g.T : t % 11, now = this.stand(P, u, o.S), F0 = o.F ||= H.frame(o.x, o.y, o.z, o.yaw); H.putM('felt', F0);
      o.hover = -1; if (g && g.who === H.me && g.pick === null && u > P.end) { const C = H.play.camera, d = C.getWorldDirection(H.look ||= new THREE.Vector3()), s = Math.sin(o.yaw), k = Math.cos(o.yaw), v = d.y < -.05 ? (o.y + FELT + .06 - C.position.y) / d.y : 2, x = C.position.x + d.x * v - o.x, z = C.position.z + d.z * v - o.z, lx = k * x - s * z; let b = 9; for (let c = 0; c < 3; c++) { const e = Math.abs(o.S[c].x - lx); if (e < b) { b = e; o.hover = c; } } }
      const pea = P.pea ?? 1, open = (c) => { if (g) { if (u < 1.1) return c === pea && u > .15 && u < .85 ? 1 : 0; if (g.pick === null) return c === o.hover ? .10 : 0; const v = t - g.at; return c === g.pick && v > .05 && v < 2.6 || c === pea && v > .75 && v < 2.6 ? 1 : 0; } return 0; }; let raised = -1;
      for (let c = 0; c < 3; c++) { const S = o.S[c], k = o.lift[c].step(open(c), dt), v = o.lift[c].v; if (open(c) > .5) raised = c; H.inside(F0, 'beaker', S.x - k * .01, FELT + Math.max(0, k) * .15, S.z - Math.max(0, k) * .035, c * 2 + S.x * 7, -Math.max(0, k) * .62 - S.z * .5, clamp(-S.v * .035, -.14, .14) + (c === o.hover ? Math.sin(t * 9) * .02 : 0) + v * .006); }
      const showing = g ? (u < 1.1 || g.pick !== null) : false; if (showing && o.lift[pea].x > .04) { const S = o.S[pea], w = u < 1.1 ? 0 : Math.sin(Math.min(1, (t - g.at) * 1.5) * PI) * .02; H.inside(F0, 'pea', S.x + w, FELT + .021, S.z + .012, 0, w * 40); }
      // His hands: on the two cups that change places, on the one he lifts, or resting at the edge of the table.
      const A = o.hands, e = 1 - Math.exp(-dt * (now ? 30 : 11)), go = (h, x, y, z) => { const p = A[h]; p[0] += (x - p[0]) * e; p[1] += (y - p[1]) * e; p[2] += (z - p[2]) * e; }, top = FELT + .118, rest = (h) => go(h, (h === 'l' ? .27 : -.27) + Math.sin(t * .7 + o.id) * .012, FELT + .03, -.17 + Math.sin(t * .53) * .01), pointing = t < (o.show || 0);
      if (now) { const L = o.S[now.a], R = o.S[now.b], first = now.m.p[0] < now.m.p[1]; go(first ? 'r' : 'l', L.x, top, L.z - .02); go(first ? 'l' : 'r', R.x, top, R.z - .02); } else if (raised >= 0) { const S = o.S[raised], h = S.x > 0 ? 'l' : 'r'; go(h, S.x, top + o.lift[raised].x * .16, S.z - .06); rest(h === 'l' ? 'r' : 'l'); } else { const nx = g && P.L.find((m) => m.at > u && m.at - u < .35); if (nx) { go('r', SLOT[nx.p[0]], top, -.02); go('l', SLOT[nx.p[1]], top, -.02); } else { rest('l'); rest('r'); } } o.man.grasp0 ||= o.man.grasp; o.man.grasp = pointing ? null : o.man.grasp0;
    }
  }
  /** Between two customers he keeps his fingers busy. */
  slow(seed) { const r = rng(seed), L = []; let at = 1.5 + r() * 2; for (let i = 0; i < 3; i++) { L.push({ p: [[0, 1], [1, 2], [0, 2]][Math.floor(r() * 3)], at, sec: .8 + r() * .5, way: r() < .5 ? 1 : -1 }); at += 1.3 + r() * 1.6; } return { L, end: 11 }; }
}

// ═════════════════════════ THE DOG ═════════════════════════
const SNIFF = 1.1, FAST = 4.3, BACK = 2.1, PACK = '0123456789abcdefghijklmnopqrstuvwxyz';
const pack = (P) => P.map(([x, z]) => [Math.round((x + 90) * 10), Math.round((z + 250) * 10)].map((v) => { v = clamp(v, 0, 46655); return PACK[Math.floor(v / 1296)] + PACK[Math.floor(v / 36) % 36] + PACK[v % 36]; }).join('')).join(''), unpack = (s) => { const L = []; s = String(s); for (let i = 0; i + 6 <= s.length; i += 6) L.push([parseInt(s.slice(i, i + 3), 36) / 10 - 90, parseInt(s.slice(i + 3, i + 6), 36) / 10 - 250]); return L; };
/** The same way with fewer corners, never more than eps beside it. */
const thin = (P, eps) => { if (P.length < 3) return P; let k = 0, d = 0; const [ax, az] = P[0], [bx, bz] = P.at(-1), l = Math.hypot(bx - ax, bz - az) || 1e-6; for (let i = 1; i < P.length - 1; i++) { const e = Math.abs((P[i][0] - ax) * (bz - az) - (P[i][1] - az) * (bx - ax)) / l; if (e > d) { d = e; k = i; } } return d < eps ? [P[0], P.at(-1)] : [...thin(P.slice(0, k + 1), eps).slice(0, -1), ...thin(P.slice(k), eps)]; };
class Dog extends Thing {
  type = 'dog'; name = 'Dog';
  deal(q, D) { D.take(D.walls, D.area > 2 ? 2 : 1, 90, 1.9, ([x, z, yaw], i) => { const o = D.add(this, x + Math.sin(yaw) * .25, z + Math.cos(yaw) * .25, yaw, { r: 1.9, run: null, fed: UP, rope: new Rope(11, 1.75), a: null, no: i, breed: ['hound', 'mutt'][i % 2], x0: 0, z0: 0, dir: yaw, say: 0 }); o.x0 = o.x; o.z0 = o.z; D.stay(o, .16); }); }
  use(o, at, run, t) {
    const H = this.H, away = o.run && t < o.run.done; if (H.rival && run) return t < o.fed + 30 ? null : at(away ? 'Throw it something' : 'Feed the dog', () => { if (H.pay(5)) H.do(o, 'feed'); }, { price: 5, sec: .4, pose: 'c_pickUp' });
    if (away || t < o.fed + 30 || t < (o.tired || 0)) return null; if (H.rival && H.rival.T.mode === 0 && !H.rival.quarry().length) return null; return at('Let it search', () => { const P = this.trail(o, t); if (P) H.do(o, 'go', pack(P.slice(0, 16))); else { H.tell('No trail'); o.tired = t + 6; o.sniffAt = t; } }, { sec: .5, pose: 'c_pickUp' });
  }
  /** The way of whoever passed here, from the dog on. */
  trail(o, t) {
    const H = this.H, R = H.rival; let L = null, best = R ? 30 : 170; /* alone or together there is one trail in the whole street: he smells it from far off, and runs the first stretch */ const see = (T) => { for (const [x, z] of T) { const d = Math.hypot(x - o.x0, z - o.z0); if (d < best) { best = d; L = T.slice(T.findIndex((q) => q[0] === x && q[1] === z)); } } };
    if (R) { for (const s of R.quarry()) { const f = R.foes.get(s.id); if (f && f.s === 'h') see(f.trail.filter((q) => t - q[0] < 80).map((q) => [q[1], q[2]])); } } else { const q = H.play.brain?.target; if (q && !q.dead) { const T = [], w = {}; for (let s = 60; s >= 0; s -= 1.5) { q.at(t - s, w, null); if (Number.isFinite(w.x + w.z)) T.push([w.x, w.z]); } see(T); } }
    if (!L) return null; const G = walkGrid(H.ctx.collide), P = G.path(o.x0, o.z0, L[0][0], L[0][1], { r: .3 }) || [[o.x0, o.z0], L[0]]; const W = [...P, ...L.slice(1)]; if (!R) for (let i = 1, s = 0; i < W.length; i++) { const d = Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]); if (s + d > 95) { const k = (95 - s) / d; W[i] = [lerp(W[i - 1][0], W[i][0], k), lerp(W[i - 1][1], W[i][1], k)]; W.length = i + 1; } s += d; } return thin(W, .45);
  }
  happen(o, who, what, a, T) {
    const H = this.H; if (what === 'go') { const P = unpack(a[0]); if (P.length < 2) return; const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = L.at(-1); o.run = { T, P, L, len, there: T + SNIFF + len / FAST, home: T + SNIFF + len / FAST + 6, done: T + SNIFF + len / FAST + 6 + len / BACK, by: who, told: false }; o.tired = o.run.done + 25; H.cry('bark', o.breed, o.x, o.z); if (H.rival && H.rival.side === 2 && Math.hypot(P.at(-1)[0] - H.me.px, P.at(-1)[1] - H.me.pz) < 14) H.tell('A dog has your trail', 3); } else if (what === 'feed') { o.fed = T; H.sound('gulp', o.x, o.z); if (who === H.me) H.tell('It lies down'); const r = o.run; if (r && T < r.done) { const s = this.along(r, T); r.stop = s; r.done = T + 30 + s / BACK; r.home = T + 30; } }
  }
  along(r, t) { if (t > r.home) return Math.max(0, (r.stop ?? r.len) - (t - r.home) * BACK); return r.stop ?? clamp((t - r.T - SNIFF) * FAST, 0, r.len); }
  at(r, s, out) { let i = 1; while (i < r.L.length - 1 && r.L[i] < s) i++; const k = clamp((s - r.L[i - 1]) / Math.max(.01, r.L[i] - r.L[i - 1])); out.x = lerp(r.P[i - 1][0], r.P[i][0], k); out.z = lerp(r.P[i - 1][1], r.P[i][1], k); return out; }
  update(t, dt) {
    const H = this.H, p = H.play.player; for (const o of this.list) {
      const r = o.run && t < o.run.done ? o.run : null, fed = t - o.fed; if (!o.a && !(o.a = H.animal(o.breed, dice(o.id, 3), 1.0 + dice(o.id) * .1, o.breed === 'hound' ? 'blackTan' : null))) continue; const a = o.a; let clip = 'sit', v = 0, tx, tz, face;
      if (r) { const s = this.along(r, t); this.at(r, s, _a); tx = _a.x; tz = _a.z; const back = t > r.home, ahead = this.at(r, clamp(s + (back ? -.7 : .7), 0, r.len), {}); face = Math.atan2(ahead.x - tx, ahead.z - tz); if (t < r.T + SNIFF) { clip = 'sniff'; face = o.dir + Math.sin(t * 2) * .3; } else if (back) { clip = 'trot'; v = BACK; } else if (r.stop !== undefined) { clip = fed < 4 ? 'eat' : 'lie'; face = o.dir; } else if (s < r.len) { clip = s > r.len - 6 ? 'trot' : 'run'; v = FAST; } else { let near = null, d0 = H.rival ? 11 : 15; const look = (x, z) => { const d = Math.hypot(x - tx, z - tz); if (d < d0) { d0 = d; near = [x, z]; } }; if (H.rival) { for (const q of H.rival.quarryFor(r.by)) look(q.px, q.pz); } else { const q = H.play.quarry?.(); if (q) look(q.x, q.z); } clip = near ? 'bark' : t - r.there < 2 ? 'sniff' : 'look'; face = near ? Math.atan2(near[0] - tx, near[1] - tz) : o.dir; if (near && !r.told) { r.told = true; if (r.by === H.me) { H.play.setMark(4, near[0], near[1], null, '#d8392b', 9); H.tell('The dog found somebody', 3); H.play.sound.mark(H.play.side(near[0], near[1])); } else if (H.rival?.side === 2 && Math.hypot(p.x - tx, p.z - tz) < 14) { H.heat(.4); H.tell('The dog barks at you'); } } if (near && t > o.say) { o.say = t + .7 + dice(Math.floor(t), o.id) * .7; H.cry('bark', o.breed, tx, tz); } } }
      else { const s = Math.sin(o.yaw), k = Math.cos(o.yaw); tx = o.x0 - k * .42 + s * .30; tz = o.z0 + s * .42 + k * .30; const d = Math.hypot(p.x - tx, p.z - tz), n = Math.floor(t / 8.5 + o.id * .37); face = o.yaw + .25; clip = fed < 4 ? 'eat' : fed < 60 ? (fed < 14 ? 'lie' : 'sleep') : t < (o.sniffAt || -9) + 3 ? 'sniff' : d < 3.6 ? (Math.floor(t / 3 + o.id) % 3 ? 'sitWag' : 'wag') : ['sit', 'lie', 'sitLook', 'sit', 'scratch', 'lie', 'sitLook', 'pant'][(n * 5 + o.id) % 8]; if (d < 3.6 && clip !== 'eat') face = Math.atan2(p.x - tx, p.z - tz) * .0 + o.yaw + clamp(turn(o.yaw, Math.atan2(p.x - tx, p.z - tz)), -1.1, 1.1); }
      const e = 1 - Math.exp(-dt * 12), jump = Math.hypot(tx - a.x, tz - a.z) > 6; a.x = jump ? tx : a.x + (tx - a.x) * e; a.z = jump ? tz : a.z + (tz - a.z) * e; const g = groundY(a.x, a.z); a.y = jump ? g : a.y + (g - a.y) * (1 - Math.exp(-dt * 16)); const w = clamp(turn(o.dir, face), -1, 1) * Math.min(1, dt * (v ? 9 : 4)); o.dir += w; a.yaw = o.dir; a.roll = (a.roll || 0) + (clamp(-w / Math.max(dt, .004) * .035 * v / 4, -.16, .16) - (a.roll || 0)) * e; o.x = r ? a.x : o.x0; o.z = r ? a.z : o.z0; if (H.far(a, 75)) continue; H.show(a, clip, dt, v);
      const N = a.M.S.neck, n = Math.sin(o.dir), c = Math.cos(o.dir), low = clip === 'lie' || clip === 'sleep' ? .45 : clip === 'sit' || clip === 'sitLook' || clip === 'sitWag' ? .92 : clip === 'eat' || clip === 'sniff' ? .74 : 1, nb = { x: a.x + n * N[2] * a.s * .86, y: a.y + N[1] * a.s * .90 * low, z: a.z + c * N[2] * a.s * .86 }; H.put('post', o.x0, o.y, o.z0, o.yaw); if (r) o.rope.step(nb, null, dt, t); else o.rope.step({ x: o.x0 + Math.sin(o.yaw) * .06, y: o.y + .64, z: o.z0 + Math.cos(o.yaw) * .06 }, nb, dt, t); o.rope.draw(H, 'cord', .0085);
    }
  }
}

// ═════════════════════════ A PICTURE ON THE COLUMN ═════════════════════════
class Column extends Thing {
  type = 'column'; name = 'Column';
  deal(q, D) { D.take(D.open, D.area > 2 ? 3 : Math.max(1, Math.round(D.area)), 60, 1.7, ([x, z]) => { const o = D.add(this, x, z, q() * TAU, { r: 1.75, turn0: q() * TAU, bill: null, seen: 0 }); D.stay(o, .68); }); }
  spin(o, t) { return o.turn0 + t * .10 + Math.sin(t * .31 + o.id) * .16; }
  use(o, at, run, t) {
    const H = this.H, R = H.rival, b = o.bill, up = b && !b.off; if (R && run) return up ? at('Tear it off', () => { H.do(o, 'tear'); H.heat(-.15); }, { sec: .5, pose: 'grab' }) : null; if (up || R && !R.quarry().length || !R && !H.play.hasPicture) return null;
    return at('Put the picture up', () => { const p = H.play.player, a = r2(turn(this.spin(o, this.H.t), Math.atan2(p.x - o.x, p.z - o.z))); if (R) { const s = R.quarry()[(this.k = (this.k || 0) + 1) % R.quarry().length], w = R.known.get(s.i); H.do(o, 'post', a, s.i, ...w); } else H.do(o, 'post', a, -1, 0, 0, 0); }, { sec: .8, pose: 'a_lift' });
  }
  happen(o, who, what, a, T) {
    const H = this.H; if (what === 'post') { const R = H.rival, s = R?.seats[a[1]]; if (o.bill) this.drop(o); const kind = R ? R.kindOf(a[2]) : H.play.kind, c = document.createElement('canvas'); c.width = 320; c.height = 400; try { H.play.portrait(kind, a[3] | 0, a[4] | 0, c); const p = document.createElement('canvas'), x = p.getContext('2d'); p.width = 320; p.height = 400; x.drawImage(c, 0, 0); const g = c.getContext('2d'); g.fillStyle = '#efe6d4'; g.fillRect(0, 0, 320, 400); g.fillStyle = '#b8322a'; g.fillRect(20, 20, 280, 34); g.drawImage(p, 34, 0, 252, 300, 20, 62, 280, 318); } catch (e) { H.oops('column', e); } const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const g = new THREE.PlaneGeometry(1, 1, 8, 14), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, color: 0xd9d3c6 })); m.name = 'thing-bill'; m.frustumCulled = false; H.group.add(m); g.attributes.position.setUsage(THREE.DynamicDrawUsage); o.bill = { T, ang: a[0], m, seat: a[1], look: a.slice(2, 5), off: 0, by: who, done: false }; o.seen = T + 4; H.sound('paste', o.x, o.z); if (s && s.id === H.play.id) H.tell('Your picture is up somewhere'); } else if (what === 'tear' && o.bill && !o.bill.off) { const b = o.bill; b.off = T; b.vx = 0; H.sound('tear', o.x, o.z); if (b.by === H.me) H.tell('Your picture was torn off'); }
  }
  drop(o) { const b = o.bill; if (!b) return; this.H.group.remove(b.m); b.m.geometry.dispose(); b.m.material.map.dispose(); b.m.material.dispose(); o.bill = null; }
  clear() { for (const o of this.list) this.drop(o); }
  update(t, dt) {
    const H = this.H, R = H.rival, p = H.play.player; for (const o of this.list) {
      if (!H.far(o, 110)) { H.put('column', o.x, o.y, o.z, o.yaw); H.put('drum', o.x, o.y, o.z, this.spin(o, t)); } const b = o.bill; if (!b) continue; this.shape(o, b, t); if (b.off && t > b.off + 11) { this.drop(o); continue; } if (b.off || t < o.seen) continue;
      // Whoever walks past and looks like the picture is pointed at.
      if (R) { const s = R.seat; if (!s || s.i !== b.seat || R.s !== 'h' || R.hidden || H.me.car || H.me.kind !== R.kindOf(b.look[0]) || H.me.hat !== b.look[1] || H.me.face !== b.look[2]) continue; if (Math.hypot(p.x - o.x, p.z - o.z) < 8.5) { o.seen = t + 13; const w = R.folk.witness(p.x, p.z, 11); H.heat(.24); H.tell('They know your picture', 2.4); R.say(8, r2(p.x), r2(p.z), 1); H.do(o, 'saw', r2(p.x), r2(p.z)); if (w) H.bend(w, 'point', p.x, p.z); } }
      else { const q = H.play.quarry?.(); if (q && Math.hypot(q.x - o.x, q.z - o.z) < 11) { o.seen = t + 16; const w = H.folk?.witness(q.x, q.z, 12); if (w) H.bend(w, 'point', q.x, q.z); H.play.setMark(4, q.x, q.z, null, '#d8392b', 8); H.tell('Somebody saw them at the column', 3); H.play.sound.mark(H.play.side(q.x, q.z)); } } void dt;
    }
  }
  /** The paper: rolled down from the top, smooth on the drum, peeled from a corner, carried off by the wind. */
  shape(o, b, t) {
    const u = t - b.T, P = b.m.geometry.attributes.position, W = .66, Hh = .825, R = .562, top = 1.95, still = u > 1.5 && !b.off; b.m.visible = !this.H.far(o, 70); b.m.position.set(o.x, o.y, o.z); b.m.rotation.set(0, this.spin(o, b.off && t > b.off + .8 ? b.off + .8 : t) + b.ang, 0); if (still && b.done) return; b.done = still; const v = b.off ? t - b.off : 0, front = b.off ? Hh * 2 : smooth(u / 1.15) * (Hh + .1), peel = smooth(v / .8) * (W + Hh) * 1.02, f = Math.max(0, v - .72), fall = f > 0 ? 1.05 * (f - (1 - Math.exp(-f * 2)) / 2) : 0, gone = f > 0, sway = Math.sin(f * 2.6) * .34 * Math.min(1, f), lie = top - Hh * .6 - fall < .05, small = clamp((11 - v) / .6);
    let i = 0; for (let y = 0; y <= 14; y++) for (let x = 0; x <= 8; x++, i++) {
      const s = (x / 8 - .5) * W, h = y / 14 * Hh; let a = s / R, r = R, Y = top - h; if (!b.off && h > front) { const w = (h - front) / .045, q = .045 / (1 + w * .05); r = R + q - q * Math.cos(w); Y = top - front - q * Math.sin(w); } const c = (s + W / 2) + h; if (b.off && !gone && c < peel) { const w = Math.min(3.6, (peel - c) / .13); r = R + .13 * (1 - Math.cos(w)) + Math.max(0, peel - c - .47) * .5; a -= .13 * Math.sin(w) * .35 / R; Y += .13 * Math.sin(w) * .5 - (1 - Math.cos(w)) * .02; }
      if (gone) { const bend = Math.sin(f * 3.4 + s * 5 + h * 4) * .10, k = Math.min(1, f * 1.6), y1 = top - Hh * .5 - fall, tilt = lie ? PI / 2 : Math.sin(f * 2.6 + .8) * .8 * k, d = (h - Hh / 2); const X = s * small + sway, Yy = lie ? .022 + (Math.abs(bend) * .22) : y1 - d * Math.cos(tilt) + bend * .3, Zz = R + .10 + Math.min(f, 2.2) * .34 + d * Math.sin(tilt) * small + (lie ? 0 : bend); P.setXYZ(i, X, Math.max(.02, Yy), Zz); } else P.setXYZ(i, Math.sin(a) * r, Y, Math.cos(a) * r);
    } P.needsUpdate = true;
  }
}

// ═════════════════════════ SEED ═════════════════════════
class Feeder extends Thing {
  type = 'feeder'; name = 'Seed';
  deal(q, D) { D.take(D.open, D.area > 2 ? 3 : 1, 55, 2.2, ([x, z]) => { const yaw = front(x, z, 1.4), o = D.add(this, x, z, yaw, { r: 1.6, T: UP, flock: [], grain: [], up: null, by: null, soft: [] }); D.stay(o, .16); }); }
  use(o, at, run, t) { return t < o.T + 80 && !(o.up && t > o.up.T + 9) ? null : at('Throw seed', () => { const p = this.H.play.player, a = Math.atan2(o.x - p.x, o.z - p.z), C = this.H.ctx.collide; let bx = o.x, bz = o.z, b = -1; for (let i = 0; i < 16; i++) { const g = a + (i % 2 ? -1 : 1) * i * .2, x = o.x + Math.sin(g) * 1.9, z = o.z + Math.cos(g) * 1.9, ok = groundY(x, z) === .15 && !isRoad(x, z) && C.clear(x, z, 1.2) ? 2 : C.clear(x, z, .7) && !isRoad(x, z) ? 1 : 0; if (ok > b) { b = ok; bx = x; bz = z; } if (ok === 2) break; } this.H.do(o, 'throw', r2(bx), r2(bz)); }, { sec: .25, pose: 'a_toss' }); }
  happen(o, who, what, a, T) {
    const H = this.H; if (what === 'throw') { const r = rng(Math.floor(T * 100) + o.id), N = H.low ? 7 : 13; o.T = T; o.by = who; o.up = null; o.cx = a[0]; o.cz = a[1]; o.grain = Array.from({ length: H.low ? 24 : 44 }, () => { const g = r() * TAU, d = Math.sqrt(r()) * 1.25; return { x: o.cx + Math.sin(g) * d, z: o.cz + Math.cos(g) * d, late: r() * .22, h: .4 + r() * .6, a: r() * TAU, eaten: 8 + r() * 58 }; }); o.flock = []; for (let i = 0; i < N; i++) { const g = r() * TAU, d = .25 + Math.sqrt(r()) * 1.15, b = H.animal('pigeon', r(), 1.06 + r() * .2); if (!b) break; const w = r() * TAU; o.flock.push(Object.assign(b, { tx: o.cx + Math.sin(g) * d, tz: o.cz + Math.cos(g) * d, from: [o.cx + Math.sin(w) * (17 + r() * 9), 9 + r() * 6, o.cz + Math.cos(w) * (17 + r() * 9)], land: 2.4 + r() * 4.2, fly: 2.3 + r() * .9, bow: (r() - .5) * 9, r: r(), act: 'peck', till: 0, v: 0, dir: r() * TAU, gone: 0, state: 0 })); } H.sound('seed', o.x, o.z); }
    else if (what === 'up' && o.flock.length && !o.up) { const calm = a[2] === 1; o.up = { T, x: a[0], z: a[1] }; H.cry('flutter', 'pigeon', o.cx, o.cz); for (const b of o.flock) { b.gone = T + (calm ? b.r * 2.5 : Math.hypot(b.x - a[0], b.z - a[1]) * .07 + b.r * .16); } if (!calm) { for (let i = 0; i < 9; i++) { const q = dice(i, T); o.soft.push({ x: o.cx + (dice(i, 3) - .5) * 2, y: .5 + q, z: o.cz + (dice(i, 5) - .5) * 2, T, q }); } if (o.by === H.me && who !== H.me) { H.tell('The pigeons are up', 3); H.play.setMark(4, o.cx, o.cz, null, '#f0c75a', 8); H.play.sound.mark(H.play.side(o.cx, o.cz)); } } }
  }
  update(t, dt) {
    const H = this.H, p = H.play.player; for (const o of this.list) {
      if (H.far(o, 85)) { if (o.flock.length && t > o.T + 90) o.flock.length = 0; continue; } H.put('feeder', o.x, o.y, o.z, o.yaw); const u = t - o.T; if (u > 0 && u < 74) for (const g of o.grain) { const v = u - g.late, k = clamp(v / .55); if (v < 0 || u > g.eaten) continue; const y0 = o.y + 1.05, y1 = groundY(g.x, g.z) + .010; H.put('grain', lerp(o.x, g.x, k), lerp(y0, y1, k * k) + Math.sin(k * PI) * g.h * .5, lerp(o.z, g.z, k), g.a + v * (k < 1 ? 14 : 0), k < 1 ? v * 11 : 0); }
      if (o.flock.length) {
        if (!o.up && u > 5) { let scare = null; const v = Math.hypot(p.vx, p.vz); if (v > 2.5 && Math.hypot(p.x - o.cx, p.z - o.cz) < 2.7) scare = [p.x, p.z, 0]; else if (!H.rival) { const q = H.play.quarry?.(); if (q && Math.hypot(q.x - o.cx, q.z - o.cz) < 3.2) { scare = [q.x, q.z, 0]; H.tell('The pigeons are up', 3); H.play.setMark(4, q.x, q.z, null, '#f0c75a', 8); } } if (!scare && u > 72 && o.by === H.me) scare = [o.cx, o.cz, 1]; if (scare) H.do(o, 'up', r2(scare[0]), r2(scare[1]), scare[2]); else if (u > 78) this.happen(o, null, 'up', [o.cx, o.cz, 1], t); }
        let any = false; const W = H.crowd(o.cx, o.cz, 3.4); for (const b of o.flock) if (this.bird(o, b, t, dt, W)) any = true; if (o.up && !any) o.flock.length = 0;
      }
      for (let i = o.soft.length - 1; i >= 0; i--) { const f = o.soft[i], v = t - f.T, y = Math.max(groundY(f.x, f.z) + .012, f.y + 1.1 * Math.min(1, v * 2) - v * .30); if (v > 9) { o.soft.splice(i, 1); continue; } const down = y < groundY(f.x, f.z) + .02; H.put('feather', f.x + Math.sin(v * 2.1 + f.q * 9) * .22 * (down ? 1 : 1), y, f.z + Math.cos(v * 1.7 + f.q * 5) * .18, f.q * 6 + (down ? 0 : v), down ? 0 : Math.sin(v * 2.1 + f.q * 9) * .6, down ? 0 : Math.cos(v * 2.3) * .5, clamp((9 - v) * 2)); }
    }
  }
  /** One pigeon: comes in on a curve, brakes, eats among the others, and goes up when it has to. */
  bird(o, b, t, dt, W) {
    const H = this.H, u = t - o.T, away = b.gone && t > b.gone ? t - b.gone : -1, k = (u - b.land + b.fly) / b.fly; if (k < 0 && !b.gone) return true; if (b.gone && away >= 0 && b.state < 3) { if (k < .6) { b.state = 9; } else { b.state = 3; const l = Math.hypot(b.x - o.up.x, b.z - o.up.z) || 1, w = (b.r - .5) * 1.5; b.wx = ((b.x - o.up.x) / l) * Math.cos(w) - ((b.z - o.up.z) / l) * Math.sin(w); b.wz = ((b.x - o.up.x) / l) * Math.sin(w) + ((b.z - o.up.z) / l) * Math.cos(w); b.sx = b.x; b.sy = b.y; b.sz = b.z; } } if (b.state === 9) return false;
    if (b.state === 3) { const v = away, s = 1.2 * v + 5.6 * Math.max(0, v - .25) * (v < 1.2 ? (v - .25) / .95 * .5 + .5 : 1), c = (b.r - .5) * .9 * v, x = b.wx * Math.cos(c) - b.wz * Math.sin(c), z = b.wx * Math.sin(c) + b.wz * Math.cos(c); const ox = b.x, oz = b.z; b.x = b.sx + x * s; b.z = b.sz + z * s; b.y = b.sy + 3.3 * Math.max(0, v - .12) - .10 * v * v * (v < 9 ? 1 : 0) + Math.sin(v * 5 + b.r * 9) * .05; const dir = Math.atan2(b.x - ox, b.z - oz); if (v > .05) { const w = turn(b.yaw, dir); b.yaw += w * (1 - Math.exp(-dt * 10)); b.roll += (clamp(-w * 2.2, -.7, .7) - b.roll) * (1 - Math.exp(-dt * 6)); } b.pitch += ((v < 1.2 ? -.62 : -.22) - b.pitch) * (1 - Math.exp(-dt * 9)); H.show(b, v < .22 ? 'takeoff' : 'fly', dt, 0, .92 + b.r * .2); return v < 7; }
    if (k < 1) { const e = 1 - (1 - k) ** 1.7, A = b.from, x = lerp(A[0], b.tx, e), z = lerp(A[2], b.tz, e), side = Math.sin(e * PI) * b.bow, l = Math.hypot(b.tx - A[0], b.tz - A[2]), nx = -(b.tz - A[2]) / l, nz = (b.tx - A[0]) / l, ox = b.x, oz = b.z, g = groundY(b.tx, b.tz); b.x = x + nx * side; b.z = z + nz * side; b.y = g + A[1] * (1 - e) ** 1.25 + Math.sin(clamp((k - .8) / .2) * PI) * .12; if (b.state === 0) { b.state = 1; b.yaw = Math.atan2(b.tx - A[0], b.tz - A[2]); } else { const w = turn(b.yaw, Math.atan2(b.x - ox, b.z - oz)); b.yaw += w * (1 - Math.exp(-dt * 7)); b.roll += (clamp(-w * 2.5, -.6, .6) - b.roll) * (1 - Math.exp(-dt * 5)); } const near = k > .82; b.pitch += ((near ? -.75 : .16) - b.pitch) * (1 - Math.exp(-dt * 8)); H.show(b, near ? 'brake' : (u * .7 + b.r * 3) % 1.6 < .8 ? 'fly' : 'glide', dt, 0, .95 + b.r * .2); return true; }
    if (b.state < 2) { b.state = 2; b.dir = b.yaw; b.till = t + .5; b.act = 'look'; } b.pitch += (0 - b.pitch) * (1 - Math.exp(-dt * 9)); b.roll += (0 - b.roll) * (1 - Math.exp(-dt * 9)); let shy = null, d0 = .85; for (const w of W) { const d = Math.hypot(w.x - b.x, w.z - b.z); if (d < d0) { d0 = d; shy = w; } } const P = H.play.player, dp = Math.hypot(P.x - b.x, P.z - b.z); if (dp < d0) { d0 = dp; shy = P; }
    if (shy) { b.act = 'run'; b.v = .85; b.till = t + .4; b.dir = Math.atan2(b.x - shy.x, b.z - shy.z) + (b.r - .5); } else if (t > b.till) { const q = dice(Math.floor(t * 7), b.r * 999), far = Math.hypot(b.x - o.cx, b.z - o.cz) > 1.35; b.act = far ? 'walk' : q < .46 ? 'peck' : q < .74 ? 'peckWalk' : q < .88 ? 'walk' : q < .95 ? 'look' : 'strut'; b.till = t + .9 + dice(q * 99) * 1.9; b.v = { walk: .26, peckWalk: .07, strut: .12 }[b.act] || 0; if (b.v) b.dir = far ? Math.atan2(o.cx - b.x, o.cz - b.z) + (dice(q * 7) - .5) : b.dir + (dice(q * 31) - .5) * 3; }
    b.yaw += turn(b.yaw, b.dir) * (1 - Math.exp(-dt * 8)); if (b.v) { const x = b.x + Math.sin(b.yaw) * b.v * dt, z = b.z + Math.cos(b.yaw) * b.v * dt; if (Math.abs(groundY(x, z) - groundY(b.x, b.z)) < .04) { b.x = x; b.z = z; } else b.dir += 2; } b.y = groundY(b.x, b.z); H.show(b, b.act, dt, b.v); return true;
  }
}

// ═════════════════════════ RAIN ═════════════════════════
const SPELL = 235, WET = 46, SHEETS = ['brolly2', 'brolly2', 'brolly', 'brolly3', 'brolly4', 'brolly2'], hand = new THREE.Matrix4();
class Rain extends Thing {
  type = 'brolly'; name = 'Umbrellas'; always = true; k = 0; drops = []; held = new Map();
  deal(q, D) { this.t0 = D.t0; this.off = 55 + q() * 65; this.drops = Array.from({ length: this.H.low ? 170 : 430 }, () => [q() * 22, q() * 9, q() * 22, .86 + q() * .28]); this.k = 0; this.mine = false; D.take(D.walls, D.area > 2 ? 3 : Math.max(1, Math.round(D.area)), 50, 1.3, ([x, z, yaw]) => { const o = D.add(this, x, z, yaw, { r: 1.5 }); D.stay(o, .20); }); }
  /** 0..1: how hard it rains now. */
  wet(t) { const u = t - this.t0 - this.off; if (u < 0) return 0; const v = u % SPELL; return v > WET ? 0 : Math.min(1, v / 5, (WET - v) / 7); }
  use(o, at) { return this.mine ? at('Put it back', () => this.H.do(o, 'back'), {}) : at('Take an umbrella', () => this.H.do(o, 'take'), { pose: 'c_pickUp', sec: .25 }); }
  happen(o, who, what) { const H = this.H; if (what === 'take') { who.brolly = SHEETS[o.id % 6]; if (who === H.me) { this.mine = true; if (H.rival) H.rival.flags |= F.brolly; } H.sound('cloth', o.x, o.z); } else if (what === 'back') { who.brolly = null; if (who === H.me) { this.mine = false; if (H.rival) H.rival.flags &= ~F.brolly; } H.sound('cloth', o.x, o.z); } }
  clear() { for (const [w] of this.held) { if (w.grasp?.rain) w.grasp = null; } this.held.clear(); this.mine = false; const H = this.H; H.self.brolly = null; if (H.rival) { H.rival.me.brolly = null; for (const f of H.rival.foes.values()) f.brolly = null; } }
  has(w, t) { if (w.friend) return !!w.brolly; if (w.holds || w.inCar || w.hands0 === false) return false; const P = PEOPLE[w.person]; return !!P && !P.cane && !P.jog && !String(w.person).includes(':') && (!w.grasp || w.grasp.rain) && dice(w.no ?? 1, 41) < .66; void t; }
  update(t, dt) {
    const H = this.H, k = this.k = this.wet(t), C = H.cam, all = H.play.all; for (const o of this.list) if (!H.far(o, 60)) H.put('stand', o.x, o.y, o.z, o.yaw); if (!H.rival) { H.self.x = H.play.player.x; H.self.z = H.play.player.z; H.self.friend = true; } if (k > 0 || this.held.size || this.mine) for (let i = H.rival ? 0 : -1; i < all.length; i++) { const w = i < 0 ? H.self : all[i]; if (w.x === undefined || Math.abs(w.x - C.x) > 34 || Math.abs(w.z - C.z) > 34) { if (this.held.has(w)) this.drop(w); continue; } const open = w.friend ? !!w.brolly && !w.car && !(w.self && H.play.wheel.on) && !(w === H.me && H.ride && H.ride.type !== 'music') && (!w.grasp || w.grasp.rain) : !w.inCar && k > .12 + dice(w.no ?? 1, 7) * .5; let h = this.held.get(w); if (!h) { if (!open || !this.has(w, t) || this.held.size > (H.low ? 22 : 60)) continue; h = { k: new Spring(95, 9 + dice(w.no ?? 1, 9) * 5), up: 0, kind: w.brolly || SHEETS[Math.floor(dice(w.no ?? 1, 13) * 6)], tx: 0, tz: 0, vx: 0, vz: 0, x: w.x, z: w.z, e: dice(w.no ?? 1, 17), drawn: false }; this.held.set(w, h); this.take(w, h); } h.up = clamp(h.up + dt * (open ? 2.4 : -1.7)); h.k.step(open && h.up > .75 ? 1 : 0, dt); if (!open && h.up <= 0) this.drop(w); }
    if (H.rival && k > .5) { const R = H.rival, me = H.me; if (R.side === 2 && R.s === 'h' && !R.inside && !this.mine && !me.car) { H.heat(dt * .19); if (!this.said) { this.said = true; H.tell('It rains. Take an umbrella', 3); } } } else if (k === 0) this.said = false;
    if (k > 0) { // the drops: a box of them round the eye, each on its own way down
      const n = Math.floor(this.drops.length * k), bx = Math.floor(C.x / 22), bz = Math.floor(C.z / 22); for (let i = 0; i < n; i++) { const [a, b, c, v] = this.drops[i]; let x = bx * 22 + a, z = bz * 22 + c; if (x - C.x > 11) x -= 22; else if (x - C.x < -11) x += 22; if (z - C.z > 11) z -= 22; else if (z - C.z < -11) z += 22; const y = 9 - ((t * 8.6 * v + b) % 9); H.put('drop', x + y * .10, y + C.y - 2.6, z + y * .04, 0, .045, -.10, .8 * v, .8 + v * .35); if (i < 88) { const s = (t * 2.9 * v + b) % 1, m = Math.floor(t * 2.9 * v + b), X = C.x + (dice(i, m) - .5) * 15, Z = C.z + (dice(m, i) - .5) * 15; H.put('splash', X, groundY(X, Z) + .006, Z, m, 0, 0, .012 + s * .055, .06 * Math.sin(s * PI) + .003); } }
    }
  }
  take(w, h) { const own = { x: 0, z: 0 }; h.own = own; if (w.self && !this.H.rival) return; w.grasp = (t, G, o) => { const k = smooth(h.up), s = Math.sin(o.yaw), c = Math.cos(o.yaw), b = Math.sin(t * 1.9 + h.e * 9) * .012; grip(G.r, w.x - c * (.13 + h.e * .05) + s * (.23 + h.e * .05), groundY(w.x, w.z) + (o.y - groundY(w.x, w.z)) + 1.10 + h.e * .07 + b, w.z + s * (.13 + h.e * .05) + c * (.23 + h.e * .05), k); }; w.grasp.rain = true; }
  drop(w) { if (w.grasp?.rain) w.grasp = null; this.held.delete(w); }
  /** The umbrella itself, where the hand has come to; it lags behind the hand and leans into the way. */
  after(t, dt) {
    const H = this.H, e = 1 - Math.exp(-dt * 5); for (const [w, h] of this.held) { let x, y, z; if (w.self && !H.rival) { const p = H.play.player, s = Math.sin(p.yaw), c = Math.cos(p.yaw); x = p.x + c * .20 - s * .12; y = p.y + 1.18 + (1 - smooth(h.up)) * -.7; z = p.z - s * .20 - c * .12; } else { if (!H.play.crowd.bone(w, 'rHand', hand)) continue; const m = hand.elements; x = m[12] + m[4] * -.055; y = m[13] + m[5] * -.055; z = m[14] + m[6] * -.055; }
      if (dt > 0) { const vx = clamp((x - h.x) / dt, -6, 6), vz = clamp((z - h.z) / dt, -6, 6); h.vx += (vx - h.vx) * e; h.vz += (vz - h.vz) * e; } h.x = x; h.z = z; const lean = .055, wx = Math.sin(t * 1.3 + x * .3) * .05 * this.k, tx = h.vz * lean + wx, tz = -h.vx * lean + Math.sin(t * 1.1 + z * .3) * .05 * this.k, o = clamp(h.k.x, 0, 1.12), u = smooth(h.up), rx = lerp(2.5, clamp(tx, -.34, .34), u), rz = clamp(tz, -.34, .34) * u, ry = h.e * 6; const F0 = this.F0 ||= new THREE.Matrix4(); F0.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, 0, rz)), ONE); H.inside(F0, 'shaft', 0, .02, 0, ry); H.inside(F0, h.kind, 0, .02 - (1 - Math.min(1, o)) * .62, 0, ry, 0, 0, .13 + .87 * o, 1 + (1 - Math.min(1, o)) * .82); }
  }
}
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), ONE = new THREE.Vector3(1, 1, 1);

// ═════════════════════════ MUSIC ═════════════════════════
const BEAT = .576, ROUND = 27;
class Music extends Thing {
  type = 'music'; name = 'Music'; calm = -.18;
  deal(q, D) { this.t0 = D.t0; D.take(D.open.filter(([x, z]) => D.H.ctx.collide.clear(x, z, 2.1)), D.area > 2 ? 2 : 1, 90, 3.1, ([x, z]) => {
    const yaw = front(x, z, 2.4), o = D.add(this, x, z, yaw, { r: 2.6, cut: UP, step: -1, push: 0, off: q() * 9, seat: [], dancer: [], tune: Math.floor(q() * 4), mute: false }); o.bx = x; D.solid((C) => C.box(x, z, .66, .44, yaw)); const K = ['woman#7', 'man#2', 'man#15', 'woman#11', 'woman#3']; for (let i = 0; i < 6; i++) { const a = yaw + (i - 2.5) * .50, d = 1.75 + (i % 2) * .55; o.seat.push([x + Math.sin(a) * d, z + Math.cos(a) * d, a + PI]); } for (let i = 0; i < (D.H.low ? 3 : 4); i++) { const s = o.seat[[0, 2, 5, 3][i]], w = this.dancer(K[i], s, o, i); o.dancer.push(w); D.actors.push(w); } }); }
  /** Seconds of music up to now: it stands still while the music does. */
  clock(o, t) { const u = t - this.t0 + o.off + 40, n = Math.floor(u / ROUND), v = u - n * ROUND, a = 13 + dice(n, o.id) * 8; let s = n * (ROUND - 2.8) + (v < a ? v : v < a + 2.8 ? a : v - 2.8), on = v < a || v > a + 2.8; const c = t - o.cut; if (c >= 0 && c < 4.2) { on = false; s = o.cutS ?? s; } o.playing = on; return s; }
  dancer(kind, s, o, i) {
    if (!PEOPLE[kind]) kind = kind.startsWith('w') ? 'woman' : 'man'; const me = this, C = PEOPLE[kind].clips, L = ['dance', 'dance2', 'groove', 'dance3', 'a_twoStep', 'nodAlong'].filter((c) => C[c]), w = { person: kind, spot: { ...o, id: o.id + 31 + i }, x: s[0], z: s[1], d: 0, at(t, q) { q.x = s[0]; q.z = s[1]; q.y = groundY(s[0], s[1]); q.pin = true; const u = me.clock(o, t), T = u + i * .13, n = Math.floor(T / 9.2 + i * .37), c = L[(n * 5 + i * 2) % L.length], p = L[((n - 1) * 5 + i * 2) % L.length], v = (T / 9.2 + i * .37 - n) * 9.2, ph = (k) => T / (Math.max(1, Math.round(C[k].dur / BEAT)) * BEAT); q.yaw = s[2] + Math.sin(u * .43 + i * 2) * .5; q.clip = c; q.phase = ph(c); if (v < .7) { q.clip = p; q.phase = ph(p); q.clip2 = c; q.phase2 = ph(c); q.mix = smooth(v / .7); } } }; w.do = () => {}; return w;
  }
  use(o, at, run, t) { const H = this.H, R = H.rival; if (R && !run) return t < o.cut + 16 ? null : at('Stop the music', () => H.do(o, 'cut'), { sec: .2, pose: 'c_pickUp' }); const s = this.free(o); return !s ? null : at('Dance', () => { H.board(o); o.my = s; o.still = o.asked = 0; o.since = t; H.play.player.place(s[0], s[1], s[2] + PI); if (R) { R.turnTo = s[2] + PI; R.cam.on = false; } H.pose('dance'); H.do(o, 'in'); }, { sec: .2 }); }
  free(o) { for (const i of [1, 4, 3, 2]) { const s = o.seat[i]; if (o.dancer.some((d) => Math.hypot(d.x - s[0], d.z - s[1]) < .5) || this.H.players().some((b) => b !== this.H.me && Math.hypot(b.px - s[0], b.pz - s[1]) < .5)) continue; return s; } return null; }
  riding(o, at, t) { const H = this.H; if (!o.playing && !o.still) return at('Stand still', () => { o.still = t; H.pose(''); H.sound('done', o.x, o.z); }, { left: () => clamp(1 - (H.t - o.asked) / 1.35) }); return at('Stop dancing', () => H.leave()); }
  off(o) { const H = this.H, p = H.play.player; H.pose(''); p.vx = p.vz = 0; o.still = 0; }
  happen(o, who, what, a, T) { if (what === 'cut') { o.cutS = undefined; o.cutS = this.clock(o, T - .001); o.cut = T; this.H.sound('scratch', o.x, o.z); if (who === this.H.me) this.H.tell('Who is still dancing?'); } }
  move(o, t) { const H = this.H; if (o.playing) { if (o.still && t > o.still + .3) { o.still = 0; H.pose('dance'); } o.asked = t; } else if (!o.still && t > o.asked + 1.35) { H.tell(H.rival ? 'You danced on' : 'Too late'); H.heat(.6); H.sound('no', o.x, o.z); const w = H.rival?.folk.witness(o.x, o.z, 9); if (w) H.bend(w, 'point', H.me.px, H.me.pz); H.leave(); } }
  update(t, dt) {
    const H = this.H; for (const o of this.list) {
      const s = this.clock(o, t); if (H.far(o, 60)) continue; const b = s / BEAT, n = Math.floor(b * 2), f = b - Math.floor(b); if (o.playing && n !== o.step) { o.step = n; if (!H.far(o, 34)) this.play(o, n); } o.push = o.playing ? Math.exp(-f * 5.5) : o.push * Math.exp(-dt * 12); const k = o.push, F0 = o.F ||= H.frame(o.x, o.y, o.z, o.yaw), jump = Math.sin(Math.min(1, f * 3) * PI) * .010 * (o.playing ? 1 : 0); H.inside(F0, 'radio', 0, 0, 0); H.inside(F0, 'boom', 0, .436 + jump, 0, .04 * Math.sin(b * .4), jump * 1.4, Math.sin(b * PI) * .006 * (o.playing ? 1 : 0)); for (const x of [-.20, .20]) H.inside(F0, 'cone', x, .571 + jump, .088 + k * .016, 0, 0, 0, 1 + k * .05);
    }
  }
  /** Two steps a beat: drum, hand clap, a bass that goes round in four bars. */
  play(o, n) { const H = this.H, i = n % 16, bar = Math.floor(n / 16) % 4, S = (w) => H.sound(w, o.x, o.z, .8); if (i % 4 === 0 || i === 10) S('kick'); if (i % 8 === 4) S('clap'); S(i % 2 ? 'hat' : 'tick'); const B = [[0, 0, 3, 0, 5, 0, 3, 0], [0, 0, 0, 7, 5, 0, 3, 0], [0, 3, 0, 5, 0, 7, 0, 5], [0, 0, 7, 0, 3, 0, 5, 3]][o.tune]; if (i % 2 === 0) { const root = [0, 0, -4, -2][bar], v = B[i / 2]; if (v || i === 0) S('bass' + (root + v)); } if (i === 6 || i === 14 || i === 11) S('stab' + ([0, 0, -4, -2][bar] + 12)); }
}

// ═════════════════════════ WATER ═════════════════════════
const JET = 17;
class Hydrant extends Thing {
  type = 'hydrant'; name = 'Hydrant';
  deal(q, D) { const L = HYDRANTS.filter((h) => D.inside(h[1], 6)).sort((a, b) => dice(a[1], D.seed % 97) - dice(b[1], D.seed % 97)).slice(0, D.area > 2 ? 5 : 3); for (const [x, z] of L) D.add(this, x, z, x < 0 ? -PI / 2 : PI / 2, { r: 1.4, T: UP, wet: new Set(), beads: Array.from({ length: this.H.low ? 130 : 270 }, () => [q(), q() - .5, q() - .5, q()]), snd: 0 }); }
  use(o, at, run, t) { return t < o.T + JET + 20 ? null : at('Open the hydrant', () => { this.H.do(o, 'open'); this.H.heat(.12); }, { sec: .8, pose: 'c_pickUp' }); }
  happen(o, who, what, a, T) { if (what === 'open') { o.T = T; o.wet.clear(); this.H.sound('clang', o.x, o.z); } }
  aim(o, t) { return o.yaw + Math.sin((t - o.T) * .55) * .34 + Math.sin((t - o.T) * 1.7 + 1) * .06; }
  force(o, t) { const u = t - o.T; return u < 0 || u > JET ? 0 : Math.min(1, u * 1.1, (JET - u) / 2.2) * (.93 + .07 * Math.sin(u * 7)); }
  update(t, dt) {
    const H = this.H, p = H.play.player; for (const o of this.list) {
      const k = this.force(o, t); if (k <= 0 || H.far(o, 60)) continue; const u = t - o.T, y0 = o.y + .50; H.put('wrench', o.x, o.y + .80, o.z, u * (u < 1.2 ? 5 : 0) + 1); if (t > o.snd) { o.snd = t + .9; H.sound('jet', o.x, o.z); } const life = .74; { let px = 0, py = 0, pz = 0; for (let i = 0; i <= 9; i++) { const v = i / 9 * .30, b = t - v, F1 = this.force(o, b); if (F1 <= .05) break; const d = this.aim(o, b), q = .10 + 8.6 * F1 * v, x = o.x + Math.sin(d) * q, z = o.z + Math.cos(d) * q, y = y0 + 2.1 * F1 * v - 4.9 * v * v + Math.sin(t * 31 + i * 1.7) * .006 * i; if (i) H.line('stream', px, py, pz, x, y, z, .030 + i * .0035 + Math.sin(t * 40 - i * 2) * .003); px = x; py = y; pz = z; } }
      for (const [a, sx, sy, r] of o.beads) { // a tight rope of water at the mouth that comes apart on its way
        const v = (u * (1.25 + r * .15) + a) % 1 * life, born = t - v, F1 = this.force(o, born); if (F1 <= .02) continue; const w = v / life, d = this.aim(o, born) + sx * .20 * w, S = (9.2 - r * 1.3) * F1, s = Math.sin(d), c = Math.cos(d), up = (2.1 + sy * 1.5) * F1, q = .16 + S * v, off = sy * (.045 + w * .16), x = o.x + s * q + c * off, z = o.z + c * q - s * off, y = y0 + sx * .05 + up * v - 4.9 * v * v, g = groundY(x, z);
        if (y > g) { const k = 1 - w * .45; H.dash('bead', x, y, z, s * S, up - 9.8 * v, c * S, (.005 + r * .009) * k + .002, (.030 + r * .045) * k); } else { const over = Math.min(1, (g - y) / .8); if (r < .5) H.put('splash', x, g + .008, z, a * 9, 0, 0, .03 + over * .12, .13 * (1 - over) + .006); else H.dash('bead', x + s * over * .25, g + Math.sin(over * PI) * (.10 + r * .16), z + c * over * .25, s, .4 - over, c, .008 * (1 - over) + .003, .014); }
      }
      const d = this.aim(o, t), fx = Math.sin(d), fz = Math.cos(d), hit = (x, z) => { const dx = x - o.x, dz = z - o.z, a = dx * fx + dz * fz; return a > .2 && a < 6.6 * k && Math.abs(dx * fz - dz * fx) < .42 + a * .07 ? 1 - a / 9 : 0; };
      if (!H.ride && !H.play.wheel.on) { const f = hit(p.x, p.z); if (f) { p.vx += fx * f * 30 * k * dt; p.vz += fz * f * 30 * k * dt; H.play.jolt = Math.max(H.play.jolt, .35); if (Math.hypot(p.vx - fx * 3, p.vz - fz * 3) > 4.4) H.slip('Water'); if (t > (o.felt || 0)) { o.felt = t + 6; H.heat(.15); H.sound('cloth', p.x, p.z); } } }
      for (const w of H.crowd(o.x, o.z, 8)) if (!o.wet.has(w) && hit(w.x, w.z)) { o.wet.add(w); H.bend(w, 'hop', w.x - fx, w.z - fz); }
    }
  }
}

export const STANDING = [Stall, Cups, Dog, Column, Feeder, Rain, Music, Hydrant];
