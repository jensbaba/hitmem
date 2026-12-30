// THINGS FOR THE FUN OF IT: stars to find, a ball and a goal, a wheel of fortune, banana peels, and what a person can say without a word.
// Built like the others (index.js): deal() puts them down, use() offers what a hand can do, happen() follows on every screen, update() moves and draws.
// A kick, a spin and a peel travel as events with where and how fast, so every screen plays it out for itself.
import { rng } from '../kit.js';
import { groundY, isRoad } from '../layout.js';
import { mine, HATS } from '../versus/wear.js';
import { PI, TAU, Thing, clamp, dice, front, r2 } from './standing.js';

const fwd = (p) => [-Math.sin(p.yaw), -Math.cos(p.yaw)];

// ═════════════════════════ STARS ═════════════════════════
export const STAR = { pay: 5, all: 30 };
class Stars extends Thing {
  type = 'stars'; name = 'Star';
  deal(q, D) { D.take(D.flat, 10, 40, .6, ([x, z]) => { D.add(this, x, z, q() * TAU, { r: 0, untagged: true, taken: 0 }); }); }
  get left() { return this.list.filter((o) => !o.taken).length; }
  happen(o, who, what, a, T) {
    const H = this.H; if (what !== 'got' || o.taken) return; o.taken = T || .01; H.sound('coin', o.x, o.z); if (who !== H.me) return; const left = this.left; H.earn(left ? STAR.pay : STAR.pay + STAR.all); H.tell(left ? `Star $${STAR.pay}. ${left} left` : `Every star. $${STAR.pay + STAR.all}`, 2);
  }
  update(t) {
    const H = this.H, p = H.play.player, near = H.playing; for (const o of this.list) {
      if (o.taken) { const u = t - o.taken; if (u >= 0 && u < .6) H.put('star', o.x, o.y + 1 + u * 2.4, o.z, t * 14, 0, 0, 1 - u / .6); continue; }
      if (near && Math.hypot(o.x - p.x, o.z - p.z) < .8) { H.do(o, 'got'); continue; } if (!H.far(o, 60)) H.put('star', o.x, o.y + 1 + Math.sin(t * 2.2 + o.id) * .09, o.z, t * 1.7 + o.id);
    }
  }
}

// ═════════════════════════ BALL ═════════════════════════
export const GOAL = { pay: 5, paid: 3 }; // only the first few of a round bring money, so nobody stands there all day
const BALL = .12, MOUTH = 1.05, BAR = 1.2, _q = { x: 0, z: 0 };
class Ball extends Thing {
  type = 'ball'; name = 'Ball';
  deal(q, D) {
    this.mine = 0;
    const C = D.H.ctx.collide, open = ([x, z, yaw]) => [1.4, 2.8, 4.2, 5.6].every((d) => { const a = x + Math.sin(yaw) * d, b = z + Math.cos(yaw) * d; return C.clear(a, b, .7) && !isRoad(a, b); });
    D.take(D.walls.filter(open), D.area > 2 ? 2 : 1, 90, 2.4, ([x, z, yaw]) => {
      const s = Math.sin(yaw), k = Math.cos(yaw), home = [x + s * 3.4, z + k * 3.4];
      D.add(this, home[0], home[1], yaw, { r: 1.5, gx: x + s * .1, gz: z + k * .1, home, goals: 0, scored: 0, by: null, T: -99, touch: 0, hit: new Set(), b: { x: home[0], z: home[1], y: groundY(...home) + BALL, vx: 0, vy: 0, vz: 0, spin: 0, way: 0 } });
    });
  }
  /** vx, vy, vz from where the ball is now. */
  kick(o, vx, vy, vz) { const b = o.b; o.touch = this.H.t + .3; this.H.do(o, 'kick', r2(b.x), r2(b.z), r2(vx), r2(vy), r2(vz)); }
  use(o, at) { if (o.scored) return null; return at('Kick', () => { const p = this.H.play.player, [fx, fz] = fwd(p); this.kick(o, fx * 9.5, clamp(2.8 + p.pitch * 6, .6, 5.5), fz * 9.5); }); }
  happen(o, who, what, a, T) {
    const H = this.H, b = o.b; if (what === 'kick') { b.x = a[0]; b.z = a[1]; b.y = Math.max(b.y, groundY(b.x, b.z) + BALL); b.vx = a[2]; b.vy = a[3]; b.vz = a[4]; o.by = who; o.T = T; o.scored = 0; o.hit.clear(); H.sound('thud', b.x, b.z, Math.hypot(b.vx, b.vz) > 6 ? 1.4 : .7); }
    else if (what === 'goal' && !o.scored) { o.scored = T || .01; o.goals++; H.sound('done', o.gx, o.gz, 2); for (const w of H.crowd(o.gx, o.gz, 10)) if (dice(w.no || 0, T) < .45) H.bend(w, 'cheer', o.gx, o.gz); if (who !== H.me) H.tell(`Goal ${o.goals}`, 2); else if (++this.mine <= GOAL.paid) { H.earn(GOAL.pay); H.tell(`Goal! $${GOAL.pay}`, 2); } else H.tell('Goal!', 2); }
  }
  /** Home again, at rest. */
  back(o) { const b = o.b; [b.x, b.z] = o.home; b.y = groundY(b.x, b.z) + BALL; b.vx = b.vy = b.vz = 0; o.scored = 0; o.T = -99; }
  step(o, h) {
    const C = this.H.ctx.collide, b = o.b; b.vy -= 9.8 * h; let x = b.x + b.vx * h, z = b.z + b.vz * h, y = b.y + b.vy * h; const G = groundY(x, z) + BALL;
    if (y <= G) { y = G; const hard = -b.vy; b.vy = hard > 1.1 ? hard * .55 : 0; if (hard > 2.5) this.H.sound('thud', x, z, .4); const v = Math.hypot(b.vx, b.vz), k = v > 1.3 * h ? 1 - 1.3 * h / v : 0; b.vx *= k; b.vz *= k; }
    if (C.hit(x, z, BALL)) { _q.x = x; _q.z = z; C.resolve(_q, BALL); const nx = _q.x - x, nz = _q.z - z, l = Math.hypot(nx, nz); if (l > 1e-5) { const d = (b.vx * nx + b.vz * nz) / l; if (d < 0) { b.vx -= nx / l * d * 1.7; b.vz -= nz / l * d * 1.7; } x = _q.x; z = _q.z; } }
    b.x = x; b.y = y; b.z = z;
  }
  update(t, dt) {
    const H = this.H, p = H.play.player, on = H.playing; for (const o of this.list) {
      const b = o.b; if (o.scored && (t > o.scored + 1.8 || t < o.scored - 1)) this.back(o);
      const v = Math.hypot(b.vx, b.vz), s = Math.sin(o.yaw), k = Math.cos(o.yaw);
      if (v > .02 || b.vy) {
        const out = (b.x - o.gx) * s + (b.z - o.gz) * k, n = Math.max(1, Math.ceil(dt / .02)); for (let i = 0; i < n; i++) this.step(o, Math.min(dt, .1) / n);
        const now = (b.x - o.gx) * s + (b.z - o.gz) * k, side = (b.x - o.gx) * k - (b.z - o.gz) * s; if (on && o.by === H.me && !o.scored && out > .1 && now <= .1 && Math.abs(side) < MOUTH && b.y - groundY(b.x, b.z) < BAR) H.do(o, 'goal');
        b.spin += v * dt / BALL; if (v > .1) b.way = Math.atan2(b.vx, b.vz);
        if (v > 2) for (const w of H.crowd(b.x, b.z, .5)) if (!o.hit.has(w) && b.y - groundY(b.x, b.z) < 1.4) { o.hit.add(w); b.vx *= -.35; b.vz *= -.35; H.bend(w, 'hop', b.x, b.z); break; }
      } else if (t > o.T + 45 && Math.hypot(b.x - o.home[0], b.z - o.home[1]) > 1) this.back(o);
      // Walking or running into it takes it along.
      if (on && !o.scored && t > o.touch && b.y - p.y < .7) { const dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz), pace = Math.hypot(p.vx, p.vz); if (d < .45 && pace > .4) { const power = Math.max(2.2, pace * 1.35 + .8); this.kick(o, (dx / (d || 1) * .4 + p.vx / pace * .6) * power, pace > 3 ? 1.8 : .4, (dz / (d || 1) * .4 + p.vz / pace * .6) * power); } }
      o.x = b.x; o.z = b.z;
      if (!H.far({ x: o.gx, z: o.gz }, 80)) H.put('goal', o.gx, groundY(o.gx, o.gz), o.gz, o.yaw); if (!H.far(o, 70)) H.put('ball', b.x, b.y, b.z, b.way, b.spin);
    }
  }
}

// ═════════════════════════ WHEEL OF FORTUNE ═════════════════════════
export const PRIZES = [0, 5, 20, 'slip', 0, 40, 'hat', 10], SPIN = 4, PRICE = 10;
/** How far round the wheel is, u seconds into a spin that ends on wedge k. */
export const turned = (k, u) => (PI * 2 * 5 + (k + .5) * PI / 4) * (1 - (1 - clamp(u / SPIN)) ** 3);
class Wheel extends Thing {
  type = 'wheel'; name = 'Wheel';
  deal(q, D) {
    D.take(D.open.filter(([x, z]) => D.H.ctx.collide.clearBox(x, z, 1.4, 1.6, front(x, z), .05)), D.area > 2 ? 2 : 1, 100, 2, ([x, z]) => { const yaw = front(x, z); D.add(this, x, z, yaw, { r: 1.9, spin: null, at: 0 }); D.solid((C) => C.box(x, z, .9, .5, yaw)); });
  }
  use(o, at, run, t) {
    const H = this.H; if (o.spin && t < o.spin.T + SPIN + 1.5 && t > o.spin.T - 1) return null;
    return at(H.rival ? 'Spin the wheel' : `Spin the wheel ($${PRICE})`, () => { if (H.rival) { if (!H.pay(PRICE)) return; } else { const C = mine(); if (C.cash < PRICE) { H.tell('Not enough money'); return; } C.earn(-PRICE); } H.do(o, 'spin', 1 + Math.floor(Math.random() * 9999)); }, { price: H.rival ? PRICE : 0 });
  }
  happen(o, who, what, a, T) { if (what === 'spin') { o.spin = { T, who, k: Math.floor(rng(a[0] | 0)() * PRIZES.length), done: false }; this.H.sound('ready', o.x, o.z); } }
  /** What the one who paid gets. */
  win(o, k) {
    const H = this.H; let p = PRIZES[k];
    if (p === 'hat') { const C = mine(), L = HATS.map((_, i) => i).filter((i) => !C.owns('hat', i)); if (L.length) { const i = L[Math.floor(Math.random() * L.length)]; C.gain('hat', i); H.tell(`Yours to wear: ${HATS[i].name}`, 3); return; } p = 5; }
    if (p === 'slip') { H.slip('Bad luck'); return; } if (p) { H.earn(p); H.tell(`You win $${p}`, 2.4); } else H.tell('Nothing', 2);
  }
  update(t) {
    const H = this.H; for (const o of this.list) {
      const g = o.spin, u = g ? t - g.T : 0; if (g) { o.at = turned(g.k, u) % TAU; const n = Math.floor(turned(g.k, u) / (PI / 4)); if (u < SPIN && n !== g.n && !H.far(o, 30)) { g.n = n; H.sound('tick', o.x, o.z); } if (u >= SPIN && !g.done) { g.done = true; H.sound(typeof PRIZES[g.k] === 'string' || PRIZES[g.k] >= 20 ? 'open' : 'no', o.x, o.z); if (g.who === H.me) this.win(o, g.k); } }
      if (H.far(o, 75)) continue; const F = o.F ||= H.frame(o.x, o.y, o.z, o.yaw); H.inside(F, 'wheelpost', 0, 0, 0); H.inside(F, 'wheeldisc', 0, 1.42, .09, 0, 0, o.at); H.inside(F, 'pointer', 0, 2.06, .13);
    }
  }
}

// ═════════════════════════ BANANA PEELS ═════════════════════════
const ARM = 1.2, LASTS = 90;
class Peels extends Thing {
  type = 'peels'; name = 'Bananas'; down = []; carried = false;
  deal(q, D) { this.down = []; this.carried = false; D.take(D.walls, D.area > 2 ? 3 : 1, 60, 1.2, ([x, z, yaw]) => { const o = D.add(this, x, z, yaw, { r: 1.4 }); D.stay(o, .32); }); }
  clear() { this.down = []; this.carried = false; }
  use(o, at) { return this.carried ? null : at('Take a banana', () => { this.carried = true; this.H.pose('c_pickUp', .8); this.H.sound('cloth', o.x, o.z); this.H.tell('Leave the peel where somebody walks', 2.6); }); }
  /** With a peel in the hand and nothing else to do: behind you it goes. */
  hand(at) {
    const H = this.H, o = this.list[0]; if (!this.carried || !o || !H.playing || H.ride) return null;
    return at('Drop the peel', () => { const p = H.play.player, [fx, fz] = fwd(p); this.carried = false; H.do(o, 'drop', r2(p.x - fx * .6), r2(p.z - fz * .6)); });
  }
  happen(o, who, what, a, T) {
    const H = this.H; if (what === 'drop') { this.down.push({ x: a[0], z: a[1], T, by: who, hit: new Set() }); if (this.down.length > 12) this.down.shift(); H.sound('cloth', a[0], a[1]); }
    else if (what === 'gone') { const i = this.down.findIndex((p) => Math.hypot(p.x - a[0], p.z - a[1]) < .2); if (i < 0) return; const p = this.down.splice(i, 1)[0]; if (p.by === H.me && who !== H.me) { H.tell('Somebody found your peel', 2.4); H.note('peels', 'trip'); } }
  }
  update(t) {
    const H = this.H, P = H.play.player; for (const o of this.list) if (!H.far(o, 60)) H.put('bananas', o.x, o.y, o.z, o.yaw);
    for (let i = this.down.length - 1; i >= 0; i--) {
      const q = this.down[i], u = t - q.T; if (u > LASTS || u < -1) { this.down.splice(i, 1); continue; } if (H.far(q, 45)) continue; H.put('peel', q.x, groundY(q.x, q.z), q.z, q.T * 7);
      if (u < ARM) continue;
      for (const w of H.crowd(q.x, q.z, .5)) if (!q.hit.has(w) && Math.hypot(w.x - q.x, w.z - q.z) < .34) { q.hit.add(w); H.bend(w, 'slid', q.x, q.z); H.sound('thud', q.x, q.z, .7); if (q.by === H.me) H.note('peels', 'trip'); }
      if (H.playing && !H.ride && Math.hypot(P.x - q.x, P.z - q.z) < .36 && Math.hypot(P.vx, P.vz) > 1 && H.slip('Banana')) H.do(this.list[0], 'gone', q.x, q.z);
    }
  }
}

// ═════════════════════════ GESTURES ═════════════════════════
/** reply: what some of those near do in answer (versus/folk.js); share: how many of them. */
export const GESTURES = [
  { key: 'wave', name: 'Wave', pose: 'waveHi', sec: 2.2, reply: 'wave', share: .75 },
  { key: 'cheer', name: 'Cheer', pose: 'applaud', sec: 2.6, reply: 'cheer', share: .35 },
  { key: 'dance', name: 'Dance', pose: 'dance', sec: 4, reply: 'cheer', share: .45 },
  { key: 'point', name: 'Point', pose: 'point', sec: 2, reply: 'look', share: .7 },
  { key: 'bow', name: 'Bow', pose: 'h_bow', sec: 2, reply: 'wave', share: .4 },
];
class Gesture extends Thing {
  type = 'gest'; name = 'Gestures'; last = -9;
  deal(q, D) { this.last = -9; D.add(this, 1e4, 1e4, 0, { r: -1, untagged: true }); } // never near anybody: only there to carry the word
  make(k) {
    const H = this.H, o = this.list[0], G = GESTURES[k]; if (!G || !o || !H.playing || H.ride || H.t < this.last + .8 && H.t > this.last - 1) return; this.last = H.t; const p = H.play.player, [fx, fz] = fwd(p);
    H.pose(G.pose, G.sec); H.tell(G.name, 1); H.do(o, 'emo', k, r2(p.x), r2(p.z), r2(p.x + fx * 9), r2(p.z + fz * 9));
  }
  happen(o, who, what, a, T) {
    const H = this.H, G = what === 'emo' && GESTURES[a[0] | 0]; if (!G) return; const [, x, z, tx, tz] = a, look = G.reply === 'look'; let n = 0;
    for (const w of H.crowd(x, z, 7)) if (w.no !== undefined && w.no < 5000 && dice(w.no, Math.floor(T)) < G.share) { if (H.folk.bend(w, G.reply, H.t, look ? tx : x, look ? tz : z)) n++; }
    if (who === H.me && n) H.note('gest', G.key, n);
  }
}

export const FUN = [Stars, Ball, Wheel, Peels, Gesture];
