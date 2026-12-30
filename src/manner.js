// NOBODY MOVES LIKE ANYBODY ELSE. The clips (people.js, moves.js) say what somebody does. This says how they do it, this one person, this one time.
//
//   A clip has an average pose, and every joint swings round its own average. Here that swing is made somewhat larger or smaller, for trunk, head and each arm by
//   itself, and it never stays the same: whoever waves twice waves differently the second time. On top come the posture a person has, the weight that goes from one
//   leg to the other, breath, and what a body does by its own mass: it leans into a bend, the shoulders come after, the eyes go first.
//
//   Nothing gets out of joint by it. Only turns are changed, never lengths. Feet are put back on the ground where the clip has them; a hand that lies on a pocket, a
//   cheek or the other arm stays lying there; elbows do not bend the wrong way. crowd.js then keeps the arms out of coats, walls and neighbours, as it always did.
//
//   Manner(id)              the same id moves the same way on every screen
//   .time(clip, c, ph, t)   the phase, a little ahead or behind. Works for everybody, however far off
//   .feel(...)              once a frame, before live(): how fast, where to, how hard they breathe
//   .live(P, ...)           bends the pose P. For people one can see properly
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), ease = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); }, wrap = (x) => Math.atan2(sin(x), cos(x));
const roll = (a, b) => { const x = sin(a * 91.345 + b * 47.853) * 24634.6345; return x - Math.floor(x); };

// ───────────────────────── what a clip is like on average ─────────────────────────
const LEARN = 22; // frames looked at, spread over the clip
const PAIR = /^(film|photo|lowPhoto|selfie|readMap|a_scarves|a_rope|a_toy|a_squeeze|grab|seat)/, SEAT = /^(seat|sit)/, EXACT = /^(readMap|eatSnack|drink|c_|a_shake|a_highFive|a_handKiss|a_statue|a_pose|grab|aim|fire|fall|hurt)/, STEADY = /^(aim|fire|c_|a_statue|a_pose|a_perch|a_toss|a_shake|a_highFive|a_handKiss|hail)/;
let budget = 0; const J = new Float64Array(7 * 160), M = new Float32Array(12 * 160), O = new Float32Array(12 * 160);
const queue = []; // clips that still have to be looked at, one after the other, a few frames of each at a time: nobody notices the work
export const newFrame = (rig, data, clips) => { budget = 6; if (rig?.ok && !rig.known) { rig.known = true; for (const k in clips) if (!clips[k].way) queue.push([rig, data, clips[k], k]); } while (budget > 0 && queue.length) { const q = queue[queue.length - 1]; if (learn(...q, true)) queue.pop(); } };
const fade = (W) => (W.k >= 1 ? 1 : ease(W.k = min(1, (performance.now() - W.since) / 700))); // what has just been learned comes in gently
const at3 = (P, i, p, o) => { const k = i * 12; o[0] = P[k] * p[0] + P[k + 1] * p[1] + P[k + 2] * p[2] + P[k + 3]; o[1] = P[k + 4] * p[0] + P[k + 5] * p[1] + P[k + 6] * p[2] + P[k + 7]; o[2] = P[k + 8] * p[0] + P[k + 9] * p[1] + P[k + 10] * p[2] + P[k + 11]; return o; };
const _a = [0, 0, 0], _b = [0, 0, 0], _c = [0, 0, 0], _d = [0, 0, 0], _e = [0, 0, 0];

/** Average turn of every joint, where the feet stand, how upright it is, and when a hand touches something. Kept with the baked clip. */
function learn(rig, data, c, name, back = false) {
  if (c.way) return c.way; if (budget <= 0) return null; const n = rig.n, w = n * 12, F = c.frames, N = min(LEARN, F), I = rig.index, G0 = c.study ||= { q: new Float64Array(n * 4), root: [0, 0, 0], held: new Float32Array(N * 2), floor: 9, tall: 0, s: 0 }, { q, root, held } = G0; let { floor, tall, s } = G0;
  for (; s < N; s++) {
    if (budget-- <= 0) { G0.s = s; G0.floor = floor; G0.tall = tall; return null; } const f = Math.floor(s * F / N), P = data.subarray((c.start + f) * w, (c.start + f + 1) * w); rig.split(P, J); for (let i = 0; i < n; i++) { const o = i * 7, k = i * 4, g = q[k] * J[o] + q[k + 1] * J[o + 1] + q[k + 2] * J[o + 2] + q[k + 3] * J[o + 3] < 0 ? -1 : 1; for (let r = 0; r < 4; r++) q[k + r] += J[o + r] * g; } for (let r = 0; r < 3; r++) root[r] += J[I.root * 7 + 4 + r] / N;
    for (const L of rig.legsOf()) floor = min(floor, at3(P, L.c, rig.bones[L.c].pos, _a)[1]); tall += at3(P, I.head, rig.bones[I.head].pos, _a)[1] / rig.bones[I.head].pos[1] / N;
    if (!rig.ok) continue; if (PAIR.test(name)) { held[s * 2] = held[s * 2 + 1] = 1; continue; } const L = rig.arm.l, R = rig.arm.r, near = Math.hypot(...[0, 1, 2].map((r) => at3(P, L.hand, L.end, _a)[r] - at3(P, R.hand, R.end, _b)[r])), both = 1 - ease((near - .10) / .14); if (c.touch) { M.set(P); rig.stand(M); }
    for (let h = 0; h < 2; h++) { const p = h ? 'r' : 'l', A = rig.arm[p]; let k = both; if (c.touch === true || c.touch === p) { const drop = (at3(P, A.up.i, A.Sh, _a)[1] - at3(P, A.hand, A.Wr, _b)[1]) / (A.A + A.B); if (drop < .90) for (let d = 0; d < A.dots.length; d += 3) { at3(P, A.dots[d].i, A.dots[d].q, _c); k = max(k, clamp(rig.expel(M, _c, .07, h ? 'l' : 'r', true) / .05)); } } held[s * 2 + h] = k; }
  }
  for (let i = 0; i < n; i++) { const k = i * 4, l = Math.hypot(q[k], q[k + 1], q[k + 2], q[k + 3]) || 1; for (let r = 0; r < 4; r++) q[k + r] /= l; }
  // Taking hold and letting go: the hand is on its way back a little before, and stays a little after.
  if (rig.ok) for (let u = 0; u < 2; u++) { const G = held.slice(); for (let s = 0; s < N; s++) for (let h = 0; h < 2; h++) { const a = c.once ? max(0, s - 1) : (s + N - 1) % N, b = c.once ? min(N - 1, s + 1) : (s + 1) % N; held[s * 2 + h] = max(G[s * 2 + h], (G[a * 2 + h] + G[b * 2 + h]) * .5); } }
  c.study = null; return c.way = { q, root, floor, tall, held, N, calm: STEADY.test(name) ? .4 : 1, k: 0, since: back ? 0 : performance.now() };
}
const holdAt = (W, c, ph, h) => { const x = (c.once ? clamp(ph) * (W.N - 1) : (ph - Math.floor(ph)) * W.N), i = Math.floor(x), j = c.once ? min(W.N - 1, i + 1) : (i + 1) % W.N, f = x - i; return W.held[(i % W.N) * 2 + h] * (1 - f) + W.held[j * 2 + h] * f; };

// ───────────────────────── one person ─────────────────────────
const KEYS = ['l', 'r'], LOW = 9, SOFT = .42; // how quickly shoulders and head follow, and how much they swing past
export class Manner {
  constructor(id) {
    this.id = id; const d = (n) => roll(id * .731 + 1.7, n), two = (n) => { const x = d(n) * 2 - 1; return Math.sign(x) * Math.pow(abs(x), .8); }; // two(): -1..1, seldom just average
    this.trunk = two(1); this.head = two(2); this.arms = [two(3), two(4)]; this.verve = two(5); this.slouch = two(6); this.side = two(7); this.tilt = two(8); this.drop = two(9); this.flare = d(10); this.bend = d(11); this.wrist = [two(12), two(13)]; this.toes = two(14); this.wide = d(15); this.spring = two(16); this.curl = two(17); this.turned = two(18); this.breath = .21 + d(19) * .09; this.off = d(20);
    this.w = Float64Array.from({ length: 24 }, (_, i) => .55 + d(30 + i) * .75); this.f = Float64Array.from({ length: 24 }, (_, i) => d(60 + i) * TAU);
    this.last = { t: -9, x: 0, z: 0, yaw: 0, v: 0 }; this.lean = this.leanV = 0; this.nod = this.nodV = 0; this.lag = this.lagV = 0; this.lead = 0; this.effort = 0; this.ph = d(21) * 9; this.cast = [{ n: '', ph: 0, a: 0 }, { n: '', ph: 0, a: 0 }]; this.turnNo = 0; this.moving = 0;
  }
  /** A slow, smooth, never repeating number between -1 and 1. rate in turns a second. */
  drift(i, t, rate) { const w = this.w[i] * rate * TAU, f = this.f[i]; return sin(t * w + f) * .60 + sin(t * w * 1.618 + f * 2.3) * .40; }

  // ───── when ─────
  time(name, c, ph, t) {
    if (EXACT.test(name)) return ph;
    if (c.once) { // every time it is done anew, a little hastier at the start or at the end
      const K = this.cast; let s = K[0].n === name ? K[0] : K[1].n === name ? K[1] : null; if (!s) { s = this.swap ? K[0] : K[1]; this.swap = !this.swap; s.n = name; s.ph = 9; } if (ph < s.ph - .02) s.a = (roll(this.id, ++this.turnNo * 1.37 + name.length) * 2 - 1) * .30; s.ph = ph; return ph <= 0 || ph >= 1 ? ph : ph + s.a * ph * (1 - ph);
    }
    if (c.stride) return ph + .022 * this.drift(0, t, .11); const g = t / c.dur, d = abs(ph - g); return ph + (d < 1e-6 ? this.off : 0) + .10 * this.drift(1, t, .05); // who only follows the clock would do it at the same moment as everybody else
  }
  // ───── how fast, where to ─────
  feel(x, z, yaw, t) {
    const L = this.last, dt = t - L.t; if (dt <= 0) return; if (dt > .3 || Math.hypot(x - L.x, z - L.z) > 3) { L.t = t; L.x = x; L.z = z; L.yaw = yaw; L.v = 0; this.lean = this.leanV = this.nod = this.nodV = this.lag = this.lagV = this.lead = 0; return; }
    const v0 = Math.hypot(x - L.x, z - L.z) / dt, v = L.v + (min(v0, 8) - L.v) * (1 - Math.exp(-dt * 9)), r = clamp(wrap(yaw - L.yaw) / dt, -4, 4), a = clamp((v - L.v) / dt, -9, 9); L.t = t; L.x = x; L.z = z; L.yaw = yaw; L.v = v; this.moving += ((v > .35 ? 1 : 0) - this.moving) * (1 - Math.exp(-dt * 5));
    const h = min(dt, .04), k = 1 + this.spring * .25, pull = (to, p, s) => (to - p) * LOW * LOW * k - s * 2 * SOFT * LOW; this.leanV += pull(clamp(-r * v * .040, -.13, .13), this.lean, this.leanV) * h; this.lean += this.leanV * h; this.nodV += pull(clamp(a * .020, -.09, .10), this.nod, this.nodV) * h; this.nod += this.nodV * h; this.lagV += pull(clamp(-r * .055, -.17, .17), this.lag, this.lagV) * h; this.lag += this.lagV * h;
    this.lead += (clamp(r * .11, -.28, .28) - this.lead) * (1 - Math.exp(-dt * 6)); this.effort += ((v > 2.6 ? 1 : 0) - this.effort) * (1 - Math.exp(-dt * (v > 2.6 ? .25 : .10))); this.ph += dt * this.breath * (1 + 1.5 * this.effort) * TAU;
  }

  // ───── how ─────
  /** P: the pose the clip gives. a, ph: the clip and its phase; b, ph2, mix: the one that blends in, or null. k = how much of all this, 0..1.
   *  fixed: the hands belong to something that is moved from elsewhere and stay exactly where they are. */
  live(P, rig, data, a, na, ph, b, nb, ph2, mix, t, k, fixed = false) {
    if (!(k > .01) || !rig.ok) return false; let m = b && mix > .002 ? mix : 0, A = learn(rig, data, a, na), B = m ? learn(rig, data, b, nb) : null; k *= (A ? fade(A) * (1 - m) : 0) + (B ? fade(B) * m : 0); if (!(k > .01)) return false; if (!A) { A = B; a = b; na = nb; ph = ph2; } if (A === B || !B) { B = null; m = 0; } const n = rig.n, I = rig.index, S = rig.bones, tall = B ? A.tall + (B.tall - A.tall) * m : A.tall, now = at3(P, I.head, S[I.head].pos, _a)[1] / S[I.head].pos[1];
    const sits = SEAT.test(na) || B && SEAT.test(nb), up = sits ? 0 : ease((min(now, tall) - .62) / .24) * k, low = sits ? .7 * k : max(up, ease((now - .45) / .15) * .45 * k); fixed ||= sits && /^seat/.test(na); const calm = B ? A.calm + (B.calm - A.calm) * m : A.calm, once = (a.once ? 1 - m : 0) + (B && b.once ? m : 0), go = this.moving; if (low <= .01) return false; // whoever lies there lies there
    this.I = I; for (let i = 0, e = n * 12; i < e; i++) O[i] = P[i]; rig.split(P, J);
    // Larger or smaller than usual: round the average of the clip.
    const liv = low * calm, amp = (own, i, rate, by, move) => clamp(1 + liv * (own * by + this.verve * .22 + this.drift(i, t, rate) * move), .40, 1.75), gT = amp(this.trunk, 2, .13, .40, .24), gH = amp(this.head, 3, .17, .38, .28), gL = amp(this.arms[0], 4, .15, .42, .26), gR = amp(this.arms[1], 5, .14, .42, .26), more = (nm, g) => { const i = I[nm]; if (i !== undefined) this.swing(i, g, A, B, m); };
    more('spine', gT); more('chest', gT); more('neck', gH); more('head', gH); more('lUpperArm', gL); more('rUpperArm', gR); const e0 = this.elbow(I.lForeArm), e1 = this.elbow(I.rForeArm); more('lForeArm', gL); more('rForeArm', gR); more('lHand', 1 + (gL - 1) * 1.3); more('rHand', 1 + (gR - 1) * 1.3);
    { const o = I.root * 7, W = A.root, V = B ? B.root : W, g = 1 + up * calm * (1 - once) * (this.spring * .45 + this.drift(6, t, .16) * .20); for (let r = 0; r < 2; r++) { const c = W[r] + (V[r] - W[r]) * m, d = J[o + 4 + r] - c; if (abs(d) < .12) J[o + 4 + r] = c + d * g; } }
    // The posture somebody has, and what never quite stands still.
    const still = up * (1 - go) * (1 - once * .7), D = (i, r, by) => this.drift(i, t, r) * by, lung = sin(this.ph) * (1 + this.effort * 1.6), shift = still * calm * (this.side * .018 + D(7, .075, .026)), bow = up * calm * (this.slouch * .10 + D(8, .06, .020)), hips = up * calm * (this.side * .034 + D(9, .08, .016)) + shift * 1.4;
    this.turn('root', up * (this.nod * .55), up * calm * D(10, .07, .02) * (1 - go), up * this.lean - hips * .5); J[I.root * 7 + 4] += shift; J[I.root * 7 + 5] -= up * (.004 + abs(shift) * .16);
    this.turn('spine', bow * .5 + up * this.nod * .3, up * (this.lag * .5 + this.turned * .05), hips * .9 - up * this.lean * .25); this.turn('chest', bow * .6 - low * .011 * lung, up * (this.lag * .5 + calm * D(11, .09, .022)), hips * .25 + low * calm * this.drop * .045);
    this.turn('neck', -bow * .55 + low * .005 * lung, up * (-this.lag * .4 + this.lead * .4), up * (-hips * .3 - this.lean * .3 + this.tilt * .05)); this.turn('head', -bow * .45 + low * calm * (D(12, .19, .030) + this.slouch * .05), up * (-this.lag * .6 + this.lead * .6) + low * calm * this.turned * .06 + D(13, .13, .070), up * (-hips * .3 - this.lean * .4) + low * calm * (this.tilt * .085 + D(14, .10, .035)));
    for (let h = 0; h < 2; h++) { // arms: how far from the body, how much bend, what the wrist does by itself; shoulders rise with the breath
      const p = KEYS[h], s = h ? -1 : 1, U = I[p + 'UpperArm'] * 7, c = low * calm * (1 - .5 * once), hang = clamp(1 - abs(J[U]) * 1.1); this.turn(p + 'UpperArm', c * (D(15 + h, .12, .030) - this.nod * .5), 0, s * c * hang * (.004 + this.flare * .11 + D(17 + h, .1, .014))); J[U + 5] += low * (.0016 * lung + s * this.drop * .011); this.turn(p + 'ForeArm', -c * hang * (this.bend * .34 + .02 + D(19 + h, .13, .06)), 0, 0); this.turn(p + 'Hand', c * (this.wrist[h] * .18 + D(21 + h, .2, .05)), 0, s * c * this.wrist[1 - h] * .14);
      for (const f of ['Index1', 'Mid1', 'Mid2']) this.turn(p + f, 0, 0, -s * low * .5 * (this.curl * .12 + D(3 + h, .15, .06)));
    }
    this.fix(I.lForeArm, e0); this.fix(I.rForeArm, e1); rig.join(J, P);
    // Feet where the clip has them, a little wider apart and lifted a little more or less.
    for (const L of rig.legsOf()) {
      const left = S[L.c].pos[0] > 0 ? 1 : -1; at3(O, L.c, S[L.c].pos, _c); at3(P, L.a, S[L.a].pos, _a); at3(P, L.b, S[L.b].pos, _b); at3(P, L.c, S[L.c].pos, _d); const ground = B ? A.floor + (B.floor - A.floor) * m : A.floor, high = max(0, _c[1] - ground), lift = 1 + up * calm * (1 - once) * (this.spring * .32 + D(left > 0 ? 5 : 6, .21, .16)); _c[0] += left * up * this.wide * .030 * (1 - once); _c[1] += min(high, .13) * (lift - 1);
      for (let r = 0; r < 3; r++) _b[r] += (_c[r] - _d[r]) * .5; rig.bendTo(L, _a, _b, _c); for (let r = 0; r < 12; r++) M[r] = O[L.c * 12 + r]; const y = left * up * (1 - once) * this.toes * .20, cy = cos(y), sy = sin(y); for (let c = 0; c < 3; c++) { const x = M[c], z = M[8 + c]; M[c] = cy * x + sy * z; M[8 + c] = -sy * x + cy * z; } rig.limb(P, L.a, L.b, L.c, _b, _c, M);
    }
    // A hand that lies somewhere goes with what it lies on.
    for (let h = 0; h < 2; h++) {
      const p = KEYS[h], R = rig.arm[p], g = fixed ? 1 : max(holdAt(A, a, ph, h) * (1 - m), B ? holdAt(B, b, ph2, h) * m : 0); if (g < .02) continue; at3(O, R.hand, R.Wr, _c); let on = I.chest; if (!fixed) { const y = at3(O, I.head, S[I.head].pos, _d)[1], r = at3(O, I.root, S[I.root].pos, _e)[1]; if (_c[1] > y - .13) on = I.head; else if (_c[1] < r + .10) on = I.root; }
      for (let r = 0; r < 12; r++) M[r] = O[R.hand * 12 + r]; if (!fixed) carry(P, O, on, _c, M); at3(P, R.up.i, R.Sh, _a); at3(P, R.fore.i, R.El, _b); at3(P, R.hand, R.Wr, _d); for (let r = 0; r < 3; r++) { const d = (_c[r] - _d[r]) * g; _c[r] = _d[r] + d; _b[r] += d * .5; }
      rig.elbowTo(R, _a, _b, _c); rig.set(P, p, _b, _c); if (g > .5) { blend9(M, P, R.hand * 12, ease((g - .5) * 2)); rig._keep(P, R, M); }
    }
    // The telephone hangs on the forearm but lies in the hand.
    if (I.phone !== undefined && J[I.phone * 7 + 5] < S[I.phone].pos[1] - S[I.rForeArm].pos[1] - .06) { const q = I.phone * 12; for (let r = 0; r < 12; r++) M[r] = O[q + r]; _c[0] = O[q + 3]; _c[1] = O[q + 7]; _c[2] = O[q + 11]; carry(P, O, I.rHand, _c, M); for (let r = 0; r < 12; r++) P[q + r] = r % 4 === 3 ? _c[(r - 3) / 4] : M[r]; }
    return true;
  }
  /** Joint i, g times as far from its average. */
  swing(i, g, A, B, m) {
    const k = i * 4, o = i * 7; let x = A.q[k], y = A.q[k + 1], z = A.q[k + 2], w = A.q[k + 3]; if (B) { const s = x * B.q[k] + y * B.q[k + 1] + z * B.q[k + 2] + w * B.q[k + 3] < 0 ? -m : m; x = x * (1 - m) + B.q[k] * s; y = y * (1 - m) + B.q[k + 1] * s; z = z * (1 - m) + B.q[k + 2] * s; w = w * (1 - m) + B.q[k + 3] * s; const l = 1 / Math.sqrt(x * x + y * y + z * z + w * w); x *= l; y *= l; z *= l; w *= l; }
    const X = J[o], Y = J[o + 1], Z = J[o + 2], W = J[o + 3]; let a = w * X - x * W - y * Z + z * Y, b = w * Y - y * W - z * X + x * Z, c = w * Z - z * W - x * Y + y * X, d = w * W + x * X + y * Y + z * Z; if (d < 0) { a = -a; b = -b; c = -c; d = -d; } // from the average to now
    const s0 = Math.sqrt(a * a + b * b + c * c); if (s0 < 1e-5) return; const h = Math.atan2(s0, d), to = h + .20 * Math.tanh(h * (g - 1) / .20) * clamp((1.45 - h) * 2), f = sin(to) / s0; a *= f; b *= f; c *= f; d = cos(to); // never more than some 23 degrees; a turn that is as good as half round stays as it is
    J[o] = w * a + x * d + y * c - z * b; J[o + 1] = w * b - x * c + y * d + z * a; J[o + 2] = w * c + x * b - y * a + z * d; J[o + 3] = w * d - x * a - y * b - z * c;
  }
  /** A small extra turn, about the axes of what the joint hangs on. */
  turn(name, x, y, z) { const i = this.I[name]; if (i === undefined) return; const o = i * 7, a = x * .5, b = y * .5, c = z * .5, d = 1 / Math.sqrt(1 + a * a + b * b + c * c), A = a * d, B = b * d, C = c * d, X = J[o], Y = J[o + 1], Z = J[o + 2], W = J[o + 3]; J[o] = d * X + A * W + B * Z - C * Y; J[o + 1] = d * Y - A * Z + B * W + C * X; J[o + 2] = d * Z + A * Y - B * X + C * W; J[o + 3] = d * W - A * X - B * Y - C * Z; }
  elbow(i) { const o = i * 7, g = J[o + 3] < 0 ? -1 : 1; return 2 * Math.atan2(J[o] * g, abs(J[o + 3])); }
  /** An elbow never opens further than straight, unless the clip had it so. */
  fix(i, was) { const e = this.elbow(i), most = max(was, -.05); if (e > most && was > -2.4) { const o = i * 7, a = (most - e) * .5, s = sin(a), c = cos(a), X = J[o], Y = J[o + 1], Z = J[o + 2], W = J[o + 3]; J[o] = X * c + W * s; J[o + 1] = Y * c + Z * s; J[o + 2] = Z * c - Y * s; J[o + 3] = W * c - X * s; } }
}
// ───────────────────────── animals, raccoons, reapers ─────────────────────────
/**
 * The same for every other skeleton: neck, head, ears, tail (and trunk and arms as long as no hand or paw is on the ground) swing a little more or less each time,
 * and look about by themselves. Whatever hangs on a joint turns round that joint, so nothing comes loose; the legs are left alone, so nobody skates.
 */
const LOOSE = [[/^(neck)/, .55, .07], [/^(head|hood)$/, .60, .11], [/ear/i, .8, .10], [/^(tail\d?|t\d)$/, .70, .09], [/^jaw$/, .3, 0], [/^(spine|chest)$/, .32, .028], [/UpperArm$/, .42, .06], [/ForeArm$/, .40, .05], [/Hand$/, .4, .06]], W = new Float32Array(12 * 160), T = new Uint8Array(160);
const turnOf = (P, i, o, k) => { const a = i * 12, S = _s; for (let c = 0; c < 3; c++) { const l = 1 / (Math.hypot(P[a + c], P[a + 4 + c], P[a + 8 + c]) || 1); S[c] = P[a + c] * l; S[3 + c] = P[a + 4 + c] * l; S[6 + c] = P[a + 8 + c] * l; }
  const m0 = S[0], m4 = S[4], m8 = S[8], tr = m0 + m4 + m8; let x, y, z, w; if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; w = s / 4; x = (S[7] - S[5]) / s; y = (S[2] - S[6]) / s; z = (S[3] - S[1]) / s; } else if (m0 > m4 && m0 > m8) { const s = Math.sqrt(1 + m0 - m4 - m8) * 2; w = (S[7] - S[5]) / s; x = s / 4; y = (S[1] + S[3]) / s; z = (S[2] + S[6]) / s; } else if (m4 > m8) { const s = Math.sqrt(1 + m4 - m0 - m8) * 2; w = (S[2] - S[6]) / s; x = (S[1] + S[3]) / s; y = s / 4; z = (S[5] + S[7]) / s; } else { const s = Math.sqrt(1 + m8 - m0 - m4) * 2; w = (S[3] - S[1]) / s; x = (S[2] + S[6]) / s; y = (S[5] + S[7]) / s; z = s / 4; } o[k] = x; o[k + 1] = y; o[k + 2] = z; o[k + 3] = w; }, _s = new Float64Array(9), Q = new Float64Array(4 * 160), Qp = new Float64Array(4);
export class Loose {
  constructor(bones) {
    const at = Object.fromEntries(bones.map((b, i) => [b.name, i])); this.bones = bones; this.up = bones.map((b) => (b.parent == null ? -1 : at[b.parent])); this.L = []; bones.forEach((b, i) => { const r = LOOSE.find((l) => l[0].test(b.name)); if (r && this.up[i] >= 0) this.L[i] = { g: r[1], d: r[2], body: /spine|chest|Arm|Hand/.test(b.name), s: this.L.filter(Boolean).length }; });
    if (at.scythe !== undefined) for (const b of ['rUpperArm', 'rForeArm', 'rHand']) delete this.L[at[b]]; /* that hand has something long in it */ this.paws = bones.map((b, i) => [b.name, i]).filter(([n]) => /Hand$|^(fl|fr|lf|rf|lFore|rFore).*(paw|foot)/i.test(n)).map((p) => p[1]); this.free = this.paws.length > 0;
  }
  /** q of joint i in what it hangs on. */
  local(P, i, o, k) { turnOf(P, this.up[i], Qp, 0); turnOf(P, i, o, k); const a = -Qp[0], b = -Qp[1], c = -Qp[2], d = Qp[3], x = o[k], y = o[k + 1], z = o[k + 2], w = o[k + 3]; o[k] = d * x + a * w + b * z - c * y; o[k + 1] = d * y - a * z + b * w + c * x; o[k + 2] = d * z + a * y - b * x + c * w; o[k + 3] = d * w - a * x - b * y - c * z; }
  mean(data, c) {
    if (c.ease) return c.ease; if (budget <= 0) return null; budget -= 6; const n = this.bones.length, w = n * 12, N = min(16, c.frames), q = new Float64Array(n * 4); for (let s = 0; s < N; s++) { const f = Math.floor(s * c.frames / N), P = data.subarray((c.start + f) * w, (c.start + f + 1) * w); this.L.forEach((l, i) => { this.local(P, i, Q, i * 4); const k = i * 4, g = q[k] * Q[k] + q[k + 1] * Q[k + 1] + q[k + 2] * Q[k + 2] + q[k + 3] * Q[k + 3] < 0 ? -1 : 1; for (let r = 0; r < 4; r++) q[k + r] += Q[k + r] * g; }); }
    this.L.forEach((_, i) => { const k = i * 4, l = Math.hypot(q[k], q[k + 1], q[k + 2], q[k + 3]) || 1; for (let r = 0; r < 4; r++) q[k + r] /= l; }); c.easeAt = performance.now(); return c.ease = q;
  }
  /** P: the pose; c: the clip it comes from; man: whose (a Manner). */
  live(P, data, c, man, t, k) {
    const B = this.bones, n = B.length, M0 = this.mean(data, c); if (!M0) return false; k *= ease((performance.now() - c.easeAt) / 700); if (k <= .01) return false; let free = this.free ? 1 : 0; for (const i of this.paws) free = min(free, clamp((at3(P, i, B[i].pos, _a)[1] - B[i].pos[1] * .12 - .06) / .12)); W.set(P); T.fill(0);
    for (let i = 0; i < n; i++) {
      const p = this.up[i], l = this.L[i], o = i * 12, own = l ? k * (l.body ? free : clamp(at3(P, i, B[i].pos, _a)[1] / (B[i].pos[1] * .7) - .3)) : 0; /* what is close to the ground stays as it is */ if (p >= 0 && T[p]) { T[i] = 1; follow(P, W, p, o); } if (own < .02) continue;
      this.local(W, i, Q, 0); const q = i * 4, x = -M0[q], y = -M0[q + 1], z = -M0[q + 2], w = M0[q + 3], X = Q[0], Y = Q[1], Z = Q[2], V = Q[3]; let a = V * x + X * w + Y * z - Z * y, b = V * y - X * z + Y * w + Z * x, e = V * z + X * y - Y * x + Z * w; const f = V * w - X * x - Y * y - Z * z; if (f < 0) { a = -a; b = -b; e = -e; } // from the average to now
      const j = l.s, g = own * (l.g * (man.verve * .5 + man.drift((j + 2) % 24, t, .19) * .7)), m = .16 / max(.16, Math.hypot(a, b, e) * abs(g) * 2), d = l.d * own; a = a * 2 * g * m + d * .5 * man.drift((j + 5) % 24, t, .16); b = b * 2 * g * m + d * man.drift((j + 9) % 24, t, .11); e = e * 2 * g * m + d * .6 * man.drift((j + 14) % 24, t, .13);
      turnOf(W, p, Qp, 0); { const u = Qp[0], v = Qp[1], s = Qp[2], h = Qp[3], tx = 2 * (v * e - s * b), ty = 2 * (s * a - u * e), tz = 2 * (u * b - v * a), A = a + h * tx + v * tz - s * ty, C = b + h * ty + s * tx - u * tz, D = e + h * tz + u * ty - v * tx; a = A; b = C; e = D; } // into the pose's own axes
      if (T[p]) { spun(P, W, p, a, b, e); a = _c[0]; b = _c[1]; e = _c[2]; } at3(P, i, B[i].pos, _a); T[i] = 1; rotate(P, o, _a, a, b, e);
    }
    return true;
  }
}
/** Bone at o goes along with bone p, which stood as in F and now stands as in P. */
function follow(P, F, p, o) { const k = p * 12; relative(P, F, k); for (let c = 0; c < 4; c++) { const x = F[o + c], y = F[o + 4 + c], z = F[o + 8 + c], e = c === 3 ? 1 : 0; for (let r = 0; r < 3; r++) P[o + r * 4 + c] = _r[r * 4] * x + _r[r * 4 + 1] * y + _r[r * 4 + 2] * z + _r[r * 4 + 3] * e; } }
const _r = new Float64Array(12);
/** What took the bone at k from F to P. Sizes fall out: both have the same. */
function relative(P, F, k) { let s0 = 0, s1 = 0, s2 = 0; for (let r = 0; r < 3; r++) { s0 += F[k + r * 4] ** 2; s1 += F[k + r * 4 + 1] ** 2; s2 += F[k + r * 4 + 2] ** 2; } for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) _r[r * 4 + c] = P[k + r * 4] * F[k + c * 4] / s0 + P[k + r * 4 + 1] * F[k + c * 4 + 1] / s1 + P[k + r * 4 + 2] * F[k + c * 4 + 2] / s2; for (let r = 0; r < 3; r++) _r[r * 4 + 3] = P[k + r * 4 + 3] - _r[r * 4] * F[k + 3] - _r[r * 4 + 1] * F[k + 7] - _r[r * 4 + 2] * F[k + 11]; }
function spun(P, F, p, a, b, e) { relative(P, F, p * 12); for (let r = 0; r < 3; r++) _c[r] = _r[r * 4] * a + _r[r * 4 + 1] * b + _r[r * 4 + 2] * e; }
/** The bone at o turned round point j by a turn vector. */
function rotate(P, o, j, a, b, e) { const h = Math.hypot(a, b, e); if (h < 1e-6) return; const s = sin(h) / h, c = (1 - cos(h)) / (h * h); for (let q = 0; q < 4; q++) { const f = q === 3 ? 1 : 0, x = P[o + q] - j[0] * f, y = P[o + 4 + q] - j[1] * f, z = P[o + 8 + q] - j[2] * f, u = b * z - e * y, v = e * x - a * z, w = a * y - b * x; P[o + q] = x + s * u + c * (b * w - e * v) + j[0] * f; P[o + 4 + q] = y + s * v + c * (e * u - a * w) + j[1] * f; P[o + 8 + q] = z + s * w + c * (a * v - b * u) + j[2] * f; } }
/** Point p and frame F, moved the way bone i moved from pose O to pose P. */
function carry(P, O, i, p, F) {
  const k = i * 12, x = p[0] - O[k + 3], y = p[1] - O[k + 7], z = p[2] - O[k + 11], a = O[k] * x + O[k + 4] * y + O[k + 8] * z, b = O[k + 1] * x + O[k + 5] * y + O[k + 9] * z, c = O[k + 2] * x + O[k + 6] * y + O[k + 10] * z; for (let r = 0; r < 3; r++) p[r] = P[k + r * 4] * a + P[k + r * 4 + 1] * b + P[k + r * 4 + 2] * c + P[k + r * 4 + 3];
  for (let q = 0; q < 3; q++) { const X = F[q], Y = F[4 + q], Z = F[8 + q], u = O[k] * X + O[k + 4] * Y + O[k + 8] * Z, v = O[k + 1] * X + O[k + 5] * Y + O[k + 9] * Z, w = O[k + 2] * X + O[k + 6] * Y + O[k + 10] * Z; for (let r = 0; r < 3; r++) F[r * 4 + q] = P[k + r * 4] * u + P[k + r * 4 + 1] * v + P[k + r * 4 + 2] * w; }
}
/** The turn in M, k of the way from the one that stands in P at o. Good enough for two that are close. */
function blend9(F, P, o, k) { if (k >= 1) return; for (let i = 0; i < 12; i++) if (i % 4 !== 3) F[i] = P[o + i] * (1 - k) + F[i] * k; for (let c = 0; c < 2; c++) { const l = Math.hypot(F[c], F[4 + c], F[8 + c]) || 1; F[c] /= l; F[4 + c] /= l; F[8 + c] /= l; } let d = F[0] * F[1] + F[4] * F[5] + F[8] * F[9]; for (let r = 0; r < 3; r++) F[r * 4 + 1] -= F[r * 4] * d; d = Math.hypot(F[1], F[5], F[9]) || 1; for (let r = 0; r < 3; r++) F[r * 4 + 1] /= d; F[2] = F[4] * F[9] - F[8] * F[5]; F[6] = F[8] * F[1] - F[0] * F[9]; F[10] = F[0] * F[5] - F[4] * F[1]; }
