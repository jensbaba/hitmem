// THE PLAYERS THEMSELVES, as bodies in the street: the others, and you too when you see yourself from behind. The rest of the crowd is what they try to look like,
// so somebody who stands still does what people do who stand still, and somebody who walks walks like anybody.
import { PEOPLE } from '../people.js';
import { Track } from '../together.js';
import { lost } from '../game/pause.js';
import { POSES, RUN } from './rules.js';
import { KINDS } from './wear.js';

const PI = Math.PI, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), clock = () => performance.now() / 1000 - lost.here;
const GAITS = ['walkEasy', 'walk', 'walkBrisk', 'walkLight', 'walkPockets', 'walkProud'], IDLE = ['stand2', 'look', 'stand3', 'phone', 'look3', 'waitShift', 'stand4', 'foldArms'];
export const F = { hidden: 1, statue: 2, vest: 4, coffee: 8, brolly: 16 };

export class Body {
  constructor(id) {
    this.id = id; this.friend = true; this.kind = 'man'; this.last = ''; this.hat = this.face = 0; let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 9973; this.h = h; this.gait = GAITS[h % GAITS.length];
    this.px = this.pz = this.yaw = 0; this.py = .15; this.speed = 0; this.ph = this.pr = 0; this.w = 1; this.run = 0; this.a = 0; this.pose = 0; this.poseT = 0; this.poseK = 0; this.old = 0; this.oldT = 0; this.flags = 0; this.drawn = false; this.s = 'y'; this.downAt = 0; this.shotAt = -9; this.points = -9; this.stillFor = 0; this.side = 0; this.stage = null; this.holds = null; this.ride = null; this.brolly = null;
    this.track = null; this.m = null; this.fresh = clock(); this.heard = -1; this.trail = []; this.trailAt = 0; this.gazeAt = { x: 0, y: 1.6, z: 0 }; this.look = null; this.name = ''; this.a5 = []; this.b20 = [];
  }
  wear(look, hat, face) { const K = KINDS(); this.kind = K[Math.min(K.length - 1, Math.max(0, look | 0))]; this.hat = hat | 0; this.face = face | 0; }
  /** On a plinth you are bronze from head to foot. */
  get person() { return this.flags & F.statue && !this.stage && PEOPLE['act:bronze'] ? 'act:bronze' : this.kind; }
  /** A message from somebody else. */
  take(m) {
    if (m === this.m) return; const first = !this.m; this.m = m; if (!this.track) this.track = new Track(); this.track.put(m.s ? m.s[0] : null, performance.now() / 1000, m.p, m.g?.c || null); this.fresh = clock(); const g = m.g; if (!g) return; this.g0 = g; const q = g.q; if (g.s !== this.s) { if (g.s === 'd') this.downAt = clock(); this.s = g.s; } this.drawn = !!g.d; if (!q) return;
    this.name = q.n; this.a5 = q.a; const b = this.b20 = q.b; this.hp = b[0] || 0; this.heat = (b[1] || 0) / 100; this.mask = b[2] || 0; this.setPose(b[3] | 0, b[4] || 0); this.flags = b[5] | 0; this.points20 = b[6] || 0; this.wear(b[7], b[8], b[9]); this.wrongs = b[10] | 0; this.got = b[11] | 0; this.help = (b[12] || 0) / 100; if (first) { this.px = m.p[0]; this.py = m.p[1]; this.pz = m.p[2]; this.yaw = m.p[3]; }
  }
  setPose(p, T) { if (p === this.pose && T === this.poseT) return; this.old = this.pose; this.oldT = this.poseT; this.pose = p; this.poseT = T; this.poseK = 0; }
  /** The others: where they were a moment ago. */
  step(dt, t) {
    if (this.track) { const p = this.track.read(performance.now() / 1000, dt), far = Math.hypot(p[0] - this.px, p[2] - this.pz) > 8, k = far ? 1 : 1 - Math.exp(-dt * 24); this.move(far ? p[0] : this.px + (p[0] - this.px) * k, p[1] === 0 && !this.py ? 0 : this.py + (p[1] - this.py) * k, far ? p[2] : this.pz + (p[2] - this.pz) * k, this.yaw + turn(this.yaw, p[3]) * k, p[4], dt); }
    if (t - this.trailAt > .5 || t < this.trailAt) { this.trailAt = t; this.trail.push([t, this.px, this.pz, this.flags]); if (this.trail.length > 160) this.trail.shift(); }
  }
  move(x, y, z, yaw, speed, dt) {
    const C = PEOPLE[this.person].clips, d = Math.hypot(x - this.px, z - this.pz); this.px = x; this.py = y; this.pz = z; this.yaw = yaw; this.speed = speed; if (d < 4) { this.ph += d / (C[this.gait]?.stride || 1.4); this.pr += d / (C.run.stride || 2.4); }
    const e = 1 - Math.exp(-dt * 8); this.w += ((speed > .3 ? 0 : 1) - this.w) * e; this.run += ((speed > 3 ? 1 : 0) - this.run) * e; this.a += ((this.drawn ? 1 : 0) - this.a) * (1 - Math.exp(-dt * 6)); this.poseK = Math.min(1, this.poseK + dt / .22); this.stillFor = speed > .3 ? 0 : this.stillFor + dt; this.holds = this.drawn && this.s === 'h' ? 'pistol' + (this.a5[7] > 0 && this.a5[7] < 5 ? this.a5[7] | 0 : '') : null;
  }
  /** Where he was `ago` seconds back, or null. */
  before(t, ago) { let b = null; for (const q of this.trail) if (t - q[0] >= ago) b = q; return b; }
  get up() { return this.s === 'h'; }
  get gone() { return clock() - this.fresh > 9; }

  at(t, o) {
    if (this.person !== this.last) { this.last = this.person; this.body = undefined; } const C = PEOPLE[this.person].clips, now = clock(); o.clip2 = null; o.phase2 = 0; o.mix = 0; o.pin = false; if (this.stage) { this.pose4(t, o, C); return; }
    if (this.s !== 'h' && this.s !== 'd' || this.flags & F.hidden || this.car) { o.hide = true; return; } o.x = this.px; o.y = this.py; o.z = this.pz; o.yaw = this.yaw + PI; o.gaze = this.gazeAt; o.gazeK = 0;
    if (this.s === 'd') { const u = (now - this.downAt) / C.fall.dur; if (u < 1) { o.clip = 'fall'; o.phase = u; } else { o.clip = 'dead'; o.phase = t / C.dead.dur; } return; }
    if (this.flags & F.statue) { o.y += .38; const u = t - this.poseT, k = this.pose && POSES[this.pose] !== 'statue' ? POSES[this.pose] : null; o.clip = 'a_pose'; o.phase = .18; if (k && C[k] && u >= 0 && u < C[k].dur) { o.clip2 = k; o.phase2 = u / C[k].dur; o.mix = Math.min(1, u * 5, (C[k].dur - u) * 5); } o.pin = true; return; }
    if (this.ride) { this.ride(t, o, C); return; } // on something of things/ that carries him
    if (this.look) { o.gaze.x = this.look.x; o.gaze.y = this.look.y; o.gaze.z = this.look.z; o.gazeK = this.look.k; }
    this.base(t, o, C, now); const p = POSES[this.pose], c = p && C[p]; let k = 0; if (c) { const u = t - this.poseT; if (u >= -.3 && (!c.once || u < c.dur)) { k = Math.min(1, this.poseK, c.once ? (c.dur - u) / .25 : 1); if (k > .01) { if (o.clip2 && o.mix > .5) { o.clip = o.clip2; o.phase = o.phase2; } o.clip2 = p; o.phase2 = c.once ? clamp(u / c.dur) : u / c.dur; o.mix = k; } } } else if (this.old && this.poseK < 1 && C[POSES[this.old]] && !C[POSES[this.old]].once) { const q = C[POSES[this.old]]; o.clip2 = POSES[this.old]; o.phase2 = (t - this.oldT) / q.dur; o.mix = 1 - this.poseK; }
  }
  idle(t) { const n = Math.floor(t / 7.7 + this.h * .13); return IDLE[(n * 5 + this.h) % IDLE.length]; }
  base(t, o, C, now) {
    const a = this.a, w = this.w, u = (now - this.shotAt) / C.fire.dur; if (u < 1 && w > .8 && a > .5) { o.clip = 'fire'; o.phase = u; return; }
    const v = (now - this.points) / 1.6; if (v < 1 && w > .8 && a < .1) { o.clip = 'stand'; o.phase = t / C.stand.dur; o.clip2 = 'point'; o.phase2 = .3 + v * .3; o.mix = Math.min(1, v * 6, (1 - v) * 5); return; }
    const run = this.side === RUN && C.runPanic ? 'runPanic' : 'run'; if (a < .01 && w < .02) { o.clip = this.gait; o.phase = this.ph; if (this.run > .01) { o.clip2 = run; o.phase2 = this.pr; o.mix = this.run; } return; }
    if (w > .985) { if (a > .01) { o.clip = 'aim'; o.phase = t / C.aim.dur; if (a < .99) { o.clip2 = 'stand'; o.phase2 = t / C.stand.dur; o.mix = 1 - a; } return; } // nobody stands like a post for long
      const i = this.idle(t), f = (t / 7.7 + this.h * .13) % 1, j = this.idle(t - 7.7), I = C[i] ? i : 'stand'; o.clip = I; o.phase = t / C[I].dur; if (f < .05 && C[j]) { o.clip2 = j; o.phase2 = t / C[j].dur; o.mix = 1 - f / .05; } return; }
    const fast = this.run > .5; o.clip = fast ? run : this.gait; o.phase = fast ? this.pr : this.ph; if (a < .01) { const i = this.idle(t); o.clip2 = C[i] ? i : 'stand'; o.phase2 = t / C[o.clip2].dur; o.mix = w; } else { o.clip2 = 'aim'; o.phase2 = t / C.aim.dur; o.mix = Math.max(w, .45 * a); }
  }
  /** In the line-up before a round: everybody in their own way. */
  pose4(t, o, C) {
    const S = this.stage; o.x = S.x; o.y = S.y; o.z = S.z; o.yaw = S.yaw; o.pin = true; o.gaze = S.eye; o.gazeK = .85; const L = [['foldArms', 'stand2', 'tapFoot'], ['stand3', 'look', 'phone'], ['wallLean', 'stand4', 'look2'], ['stand2', 'laugh', 'stand4']][S.i % 4].filter((c) => C[c] && c !== 'wallLean'), n = Math.floor(t / 8.3 + S.i * .3), c = L[n % L.length], p = L[(n + L.length - 1) % L.length], u = (t / 8.3 + S.i * .3) - n; o.clip = c; o.phase = t / C[c].dur; if (u < .06) { o.clip = p; o.phase = t / C[p].dur; o.clip2 = c; o.phase2 = t / C[c].dur; o.mix = u / .06; }
    const v = clock() - S.act; if (S.clip && C[S.clip] && v < C[S.clip].dur) { if (o.clip2 && o.mix > .5) { o.clip = o.clip2; o.phase = o.phase2; } o.clip2 = S.clip; o.phase2 = v / C[S.clip].dur; o.mix = Math.min(1, v * 6, (C[S.clip].dur - v) * 5); }
  }
}
