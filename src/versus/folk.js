// THE CROWD TAKES PART. Everybody in the street walks by a script that only depends on the time (paths.js). Whoever is startled, asked, robbed or shot gets a
// little time of their own: they stand still while the script runs on, and then walk a bit faster until they have caught up. So nobody has to send where
// the crowd is, and it is the same crowd on every screen.
//
// The crowd is also how the two sides see each other coming. Round a drawn pistol people step back with their hands up; round somebody who runs, pushes or
// steals they turn round and point.

import { PEOPLE } from '../people.js';
import { isRoad } from '../layout.js';
import { FACES, HATS, KINDS, eyewear, fits } from './wear.js';
import { lookalikes } from './alike.js';
import { MOMENT, SNITCH } from './rules.js';

const dice = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const BACK = .55; // how much faster than the script they walk afterwards

/** kind -> seconds they stand there, and what they do meanwhile: [clip, seconds] one after the other. d = 0..1 of their own. */
const DO = {
  panic: (d) => { const H = 3 + d * 2.6; return { H, L: [[d < .5 ? 'startle' : 'startle2', .55], [d < .36 ? 'cower' : d < .66 ? 'cower2' : 'handsUp', H - 1.5], ['look', 1]] }; },
  look: (d) => ({ H: 1.5 + d, L: [['look2', 1.5 + d]], face: true }),
  back: (d) => ({ H: 1.7, L: [['startle', .35], [d < .8 ? 'handsUp' : 'cower', 1.4]], face: true, step: -.35 }),
  point: () => ({ H: 2.3, L: [['point', 2.3]], face: true }),
  shout: () => ({ H: 2.9, L: [['patPockets', .8], ['point', 2.1]], face: true }),
  lifted: () => ({ H: 1.9, L: [['patPockets', 1.9]], late: 3.2 }),
  call: () => ({ H: SNITCH.call + .6, L: [['point', .9], ['phoneCall', SNITCH.call - .3]], face: true }),
  quiet: () => ({ H: 1.5, L: [['shrug', 1.5]], face: true }),
  answer: () => ({ H: 2.5, L: [['listen', .9], ['point', 1.6]], face: true }),
  no: (d) => ({ H: 1.8, L: [['listen', .8], [d < .5 ? 'shrug' : 'a_noThanks', 1.1]], face: true }),
  laugh: (d) => ({ H: 2.2 + d, L: [['laugh', 2.2 + d]], face: true }),
  wave: (d) => ({ H: 2 + d, L: [['waveHi', 2 + d]], face: true }),
  cheer: (d) => ({ H: 2.4 + d, L: [['applaud', 2.4 + d]], face: true }),
  swap: () => ({ H: 2.2, L: [['checkBag', 2.2]], face: true }),
  slid: () => ({ H: 2.1, L: [['skid', 1.1], ['look', 1]] }),
  trips: () => ({ H: 2.4, L: [['trip', 1.7], ['look', .7]] }),
  hop: () => ({ H: 1.7, L: [['jumpBack', .9], ['look2', .8]], face: true, step: -.45 }),
  fell: () => ({ H: 1e6, L: [['fall', 1.1], ['dead', 1e6]] }),
};

export class Folk {
  constructor(walkers) { this.walkers = walkers; this.by = new Map(); for (const w of walkers) if (w.no !== undefined) this.by.set(w.no, w); this.bent = new Map(); this.o = {}; this.redressed = new Map(); this.moment = null; this.lastBack = 0; }

  // ───────────── clothes ─────────────
  /** A few of them wear what the street seller has, so a hat gives nobody away. */
  open(seed, t) { this.close(); for (const w of this.walkers) { const a = dice(w.no + 1, seed % 997), b = dice(w.no + 1, seed % 991 + 3); w.hat = a < .13 ? 1 + Math.floor(a / .13 * (HATS.length - 1)) : 0; w.face = b < .08 ? 1 + Math.floor(b / .08 * (FACES.length - 1)) : 0; if (!fits(w.person, w.hat)) w.hat = 0; } this.t = t; }
  /** Seller, lookouts, contacts: they have a number of their own, and they fall like anybody. */
  guests(L) { this.extra = L; L.forEach((w, i) => { w.no = 5000 + i; this.by.set(w.no, w); }); }
  dress(w, person, hat, face) { if (!this.redressed.has(w)) this.redressed.set(w, w.person); w.worn = this.redressed.get(w); w.person = person; w.hat = fits(person, hat) ? hat : 0; w.face = eyewear(face) && PEOPLE[person]?.look?.glasses ? 0 : face; w.body = undefined; }
  /** n others who look almost like this from now on (alike.js): whoever holds a picture has to look twice. Only people who are not near (x, z).
   *  What each of them gets goes by their own number, so screens that disagree about who is near still agree about the rest. */
  doubles(person, hat, face, n, seed, t, x = 1e3, z = 1e3, mid = 0, span = 999) {
    const L = [], o = this.o; for (const w of this.walkers) { const P = PEOPLE[w.person]; if (!P || P.cane || P.jog || P.rare || w.person.includes(':') || w.no === undefined || this.redressed.has(w) || this.bent.get(w)?.kind === 'fell') continue; o.hide = false; o.x = o.z = 0; w.at(t, o, null); if (o.hide || Math.hypot(o.x - x, o.z - z) < 26 || Math.abs(o.z - mid) > span / 2 + 20) continue; L.push([dice(w.no, seed % 1009), w]); }
    L.sort((a, b) => a[0] - b[0]); n = Math.min(L.length, Math.max(n, Math.round(L.length * .09))); const V = lookalikes(person, seed);
    for (let i = 0; i < n; i++) {
      const w = L[i][1], d = (k) => dice(w.no + k, seed % 983), some = (mine, k, list) => (d(k) < (mine ? .6 : .88) ? mine : mine ? 0 : 1 + Math.floor(d(k + 1) * (list.length - 1))); // mostly the runner's own, or nothing where they have nothing
      this.dress(w, V[Math.floor(d(2) * V.length)] || person, some(hat, 3, HATS), some(face, 5, FACES));
    }
  }

  // ───────────── what they do ─────────────
  /** Gives w its own time from T on. (sx, sz): what it is about. */
  bend(w, kind, T, sx, sz) {
    if (!w || w.x === undefined) return false; const was = this.bent.get(w); if (was?.kind === 'fell' || was && was.kind === 'panic' && kind !== 'fell' && T < was.T + was.H) return false; if (w.over && !was && kind !== 'fell' && kind !== 'panic') return false;
    const d = dice((w.no || 0) + 7, Math.floor(T * 2)), D = DO[kind](d), late = D.late || 0, b = { kind, T: T + late, H: D.H, L: D.L, face: D.face ? Math.atan2(sx - w.x, sz - w.z) : null, step: D.step || 0, L0: was ? this.lag(was, T + late) : 0, d };
    if (kind === 'fell') { w.down = T; } if (!was) { const self = this; b.fn = function (t, o) { return self.over(w, t, o); }; w.over = b.fn; } else b.fn = was.fn; this.bent.set(w, b); return true;
  }
  lag(b, t) { const u = t - b.T; return u < 0 ? b.L0 : u < b.H ? b.L0 + u : Math.max(0, b.L0 + b.H - (u - b.H) * BACK); }
  over(w, t, o) {
    const b = this.bent.get(w); if (!b) { w.over = null; return false; } const lag = this.lag(b, t), u = t - b.T; if (u > b.H && lag <= 0) { this.bent.delete(w); if (w.over === b.fn) w.over = null; return false; }
    if (lag > .001) { o.y = .15; o.mix = 0; o.clip2 = null; o.hide = false; o.s = 1; o.lean = 0; o.pin = false; o.gaze = null; o.gazeK = 0; w.at(t - lag, o, null); } if (u < 0 || o.hide) return true;
    const K = PEOPLE[w.person].clips, into = smooth(u / .28), out = 1 - smooth((u - b.H) / .4), k = into * out; if (k <= .001) return true;
    if (b.face !== null) o.yaw += turn(o.yaw, b.face) * k; if (b.step) { o.x += Math.sin(b.face) * b.step * k; o.z += Math.cos(b.face) * b.step * k; }
    let a = 0, i = 0; while (i < b.L.length - 1 && u > a + b.L[i][1]) a += b.L[i++][1]; const [clip, sec] = b.L[i], C = K[clip]; if (!C) return true; const v = u - a, ph = (c, s, x) => (c.once ? Math.min(1, x / Math.min(s, c.dur)) : x / c.dur);
    if (i > 0 && v < .22 && K[b.L[i - 1][0]] && k > .98) { const p = b.L[i - 1], P = K[p[0]]; o.clip = p[0]; o.phase = P.once ? 1 : (p[1] + v) / P.dur; o.clip2 = clip; o.phase2 = ph(C, sec, v); o.mix = smooth(v / .22); return true; }
    if (k > .98) { o.clip = clip; o.phase = ph(C, sec, v); o.clip2 = null; o.mix = 0; } else { if (o.clip2 && o.mix > .5) { o.clip = o.clip2; o.phase = o.phase2; } o.clip2 = clip; o.phase2 = ph(C, sec, v); o.mix = k; } return true;
  }
  near(x, z, r, fn) { for (const L of [this.walkers, this.extra || []]) for (const w of L) if (w.x !== undefined) { const dx = w.x - x, dz = w.z - z, d = dx * dx + dz * dz; if (d < r * r) fn(w, Math.sqrt(d)); } }
  /** A bang: down on the ground near it, heads round further away. */
  bang(x, z, T) { this.near(x, z, 34, (w, d) => { this.bend(w, d < 13 + dice(w.no || 0, 3) * 5 ? 'panic' : 'look', T + d / 120, x, z); }); }
  /** Whoever stands closest and could have seen it. */
  witness(x, z, r, skip = null) { let b = null; this.near(x, z, r, (w, d) => { if (w !== skip && d < r && !this.bent.has(w) && !w.over && !isRoad(w.x, w.z)) { b = w; r = d; } }); return b; }
  /** Everybody within r of p who could see it, nearest first. sight(x0, z0, x1, z1) -> whether nothing stands between. Only the nearest few are asked. */
  eyes(p, r, sight) { const L = this.L ||= []; L.length = 0; this.near(p.x, p.z, r, (w, d) => { if (w.no < 5000 && !w.down && !w.over && !this.bent.has(w) && !isRoad(w.x, w.z)) L.push([d, w]); }); L.sort((a, b) => a[0] - b[0]); const out = []; for (let i = 0; i < L.length && i < 8 && out.length < 4; i++) if (sight(L[i][1].x, L[i][1].z, p.x, p.z)) out.push(L[i][1]); return out; }
  /** Every frame: guns = [{ x, z, yaw }] of drawn pistols; the moment that is on. */
  update(t, guns, seed, start, list) {
    if (t - this.lastBack > .15 || t < this.lastBack) { this.lastBack = t; for (const g of guns) this.near(g.x, g.z, 4.6, (w, d) => { const fx = -Math.sin(g.yaw), fz = -Math.cos(g.yaw), dx = w.x - g.x, dz = w.z - g.z; if (d > 1.4 && (dx * fx + dz * fz) / d < .25) return; const b = this.bent.get(w); if (b && (b.kind !== 'back' || t < b.T + b.H - .3)) return; this.bend(w, 'back', t, g.x, g.z); }); }
    let on = null; for (const [at, pose] of list) { const u = t - start - at; if (u > -1 && u < MOMENT.hold + MOMENT.warn + 1) on = { at: start + at, pose, u }; }
    if (on && (!this.moment || this.moment.at !== on.at) && on.u > MOMENT.warn && on.u < MOMENT.warn + 1) { this.moment = on; for (const w of this.walkers) if (w.x !== undefined && !w.over && !isRoad(w.x, w.z) && dice(w.no || 0, on.at % 1000) < .9) this.all(w, on, seed); } return on;
  }
  all(w, on, seed) { const d = dice((w.no || 0) + 11, seed % 613), self = this, clip = ['', 'lookUp', 'film', 'applaud', 'waveHi', 'photo'][on.pose], c = PEOPLE[w.person]?.clips[clip]; if (!c || PEOPLE[w.person].jog) return; const b = { kind: 'moment', T: on.at + MOMENT.warn + d * .45, H: MOMENT.hold, L: [[clip, MOMENT.hold]], face: null, step: 0, L0: 0, d }; b.fn = (t, o) => self.over(w, t, o); w.over = b.fn; this.bent.set(w, b); }

  /** The street as it was. */
  close() { for (const [w, b] of this.bent) { if (w.over === b.fn) w.over = null; } this.bent.clear(); for (const [w, p] of this.redressed) { w.person = p; w.body = w.worn = undefined; } for (const w of this.extra || []) this.by.delete(w.no); this.extra = null; this.redressed.clear(); for (const w of this.walkers) { w.hat = w.face = 0; if (w.down) w.down = undefined; } this.moment = null; }
}
export const someKind = (n) => { const K = KINDS(); return K[((n % K.length) + K.length) % K.length]; };
