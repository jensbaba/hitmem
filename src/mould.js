// HOW FAR PEOPLE DIFFER. figure.js sculpts one head and one trunk per sex; bend() there tells cousins apart. What is here makes strangers of them: the same clay pushed much further,
// so a square jaw, a hooked nose, a moon face or a stoop costs no second sculpture. Nothing here changes a look that does not ask for it.
//
//   mouldOf(M, her)       look.face.mould: bends the bare face (skin, and everything that asks the face where it is: eyes, brows, mouth, hairline, beard, glasses)
//     jaw, chin, cheek, temple   how much wider (+) or narrower (-) the head is there, as a share      square  0..1 corners on the jaw
//     out, drop      the chin forward and down, metres of a head .2355 high       cleft, twin   a dimple in the chin, a second chin
//     jowl, hollow, apple        cheeks that hang, that sink, round ones           ridge, deep   heavy brow, eyes far back        muzzle   the mouth forward       slant   forehead back (-) or forward (+)
//     nose { long, out, wide, wing, hump, tip, side, ball, root }                  the bridge longer, further out, broader, nostrils, a bump, the tip up (+) or down (-), bent aside, a round end, a high root
//   skullOf(S)            look.skull: reshapes everything that was built on the head, hair and hat too
//     tall  crown higher · face  eyes and all above them higher: a longer face · wide  share · back  share, the back of the head · top  share, how broad the crown is · lean  the crown forward
//   buildOf(D, F)         look.build: what the trunk looks like under any coat, metres unless said otherwise
//     span  shoulders wider · chest, waist, hips  all round · bust, belly2  forward · seat  backward · stoop  a round upper back · delt  share, the upper arms · thigh, calf  share · bow  knees apart (+) or together (-)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, bell = (d, w) => Math.exp(-(d * d) / (w * w));

export function mouldOf(M) {
  if (!M) return null;
  const { jaw = 0, chin = 0, cheek = 0, temple = 0, square = 0, out = 0, drop = 0, cleft = 0, twin = 0, jowl = 0, hollow = 0, apple = 0, ridge = 0, deep = 0, muzzle = 0, slant = 0 } = M, N = { long: 0, out: 1, wide: 1, wing: 1, hump: 0, tip: 0, side: 0, ball: 0, root: 0, ...M.nose };
  /** o = the point as bend() left it; x, y, z where it was; n how far the nose stands out there, e ear, q neck. */
  return (x, y, z, n, e, q, o) => {
    const free = 1 - q, a = Math.abs(x), s = Math.sign(x), f = ss(-.010, .045, z), under = ss(-.050, .004, y);
    let X = o[0], Y = o[1], Z = o[2];
    X *= 1 + free * under * (jaw * bell(y - .046, .030) + chin * bell(y - .010, .024) + cheek * bell(y - .090, .026) + temple * bell(y - .160, .034));
    if (square) { const k = square * free * under * bell(y - .026, .026) * bell(a - .040, .020) * f; X += s * .0105 * k; Z += .0080 * k; Y -= .0045 * k; }
    const low = ss(.072, .006, y) * under * free; Z += f * low * out; Y -= low * drop * ss(-.02, .03, z);
    if (cleft) Z -= cleft * .0045 * f * free * bell(x, .0055) * bell(y - .019, .012);
    if (twin) { const k = twin * ss(.022, -.012, y) * ss(-.060, -.016, y) * ss(-.02, .05, z) * bell(a, .055); Z += .013 * k; Y -= .007 * k; X *= 1 + .06 * k; }
    if (jowl) { const k = jowl * free * f * bell(y - .026, .020) * bell(a - .050, .022); X += s * .0090 * k; Y -= .0085 * k; Z += .0050 * k; }
    if (hollow) { const k = hollow * free * bell(y - .066, .020) * bell(a - .052, .022) * ss(-.02, .03, z); X -= s * .0085 * k; Z -= .0050 * k; }
    if (apple) { const k = apple * free * f * bell(y - .088, .020) * bell(a - .041, .021); Z += .0085 * k; X += s * .0055 * k; Y += .002 * k; }
    if (ridge) Z += ridge * .0080 * f * bell(y - .156, .012) * bell(a - .024, .030);
    if (deep) Z -= deep * .0060 * f * bell(y - .128, .014) * bell(a - .030, .018) * (1 - ss(0, .004, n));
    if (muzzle) Z += muzzle * .0085 * f * free * bell(y - .052, .022) * bell(a, .034);
    if (slant) Z += slant * f * ss(.160, .225, y);
    if (n > 0) { // along the nose: 0 the root between the eyes, 1 the tip
      const g = ss(0, .006, n), t = clamp((.150 - y) / .056), mid = bell(t - .46, .24), end = ss(.55, 1, t), N1 = n * (N.out - 1);
      const ball = N.ball * bell(t - .97, .30), broad = (N.wide - 1) * (.55 + .45 * bell(t - .5, .5)) + (N.wing - 1) * end + .16 * ball;
      X = X * (1 + g * (broad > 0 ? .26 * Math.tanh(broad / .26) : broad) * (1 - ss(.018, .034, a))) + g * N.side * mid * .010; Z += N1 * (.35 + .65 * ss(0, .7, t)) + g * (N.hump * .0095 * mid + N.root * .0070 * bell(t - .06, .22));
      Y -= g * t * t * N.long; Y += g * end * N.tip * .0095; if (N.tip > 0) Z -= g * .0050 * N.tip * mid;
      if (ball) { Z += .0065 * g * ball; Y -= .0010 * g * ball; }
    }
    o[0] = X; o[1] = Y; o[2] = Z; return o;
  };
}

/** Moves the points of the Builder b from number `from` on, which were drawn in the frame { y, z, s } of a head, and turns their normals with them. */
export function skullOf(b, S, { y: y0, z: z0, s }, from) {
  if (!S) return; const { tall = 0, face = 0, wide = 0, back = 0, top = 0, lean = 0 } = S, P = b.P.a, N = b.N.a, A = [0, 0, 0], B = [0, 0, 0], J = new Float64Array(9), H = 1e-3;
  const go = (x, y, z, o) => {
    const up = ss(-.045, .045, y), crown = ss(.150, .245, y);
    o[0] = x * (1 + wide * up) * (1 + top * crown); o[1] = y + face * ss(.066, .118, y) + tall * ss(.150, .235, y); o[2] = z + (z < 0 ? z * back * ss(.030, .120, y) * ss(0, -.050, z) : 0) + lean * crown; return o;
  };
  for (let i = from; i < b.count; i++) {
    const k = i * 3, x = P[k] / s, y = (P[k + 1] - y0) / s, z = (P[k + 2] - z0) / s; if (y < -.060) continue;
    for (let c = 0; c < 3; c++) { go(x + (c === 0 ? H : 0), y + (c === 1 ? H : 0), z + (c === 2 ? H : 0), A); go(x - (c === 0 ? H : 0), y - (c === 1 ? H : 0), z - (c === 2 ? H : 0), B); for (let r = 0; r < 3; r++) J[r * 3 + c] = (A[r] - B[r]) / (2 * H); }
    go(x, y, z, A); P[k] = A[0] * s; P[k + 1] = A[1] * s + y0; P[k + 2] = A[2] * s + z0;
    const [a, d, g, h, m, l, u, v, w] = J, j = i * 4, nx = N[j], ny = N[j + 1], nz = N[j + 2], qx = (m * w - l * v) * nx + (l * u - h * w) * ny + (h * v - m * u) * nz, qy = (g * v - d * w) * nx + (a * w - g * u) * ny + (d * u - a * v) * nz, qz = (d * l - g * m) * nx + (g * h - a * l) * ny + (a * m - d * h) * nz, r = 127 / (Math.hypot(qx, qy, qz) || 1);
    N[j] = Math.round(qx * r); N[j + 1] = Math.round(qy * r); N[j + 2] = Math.round(qz * r);
  }
}

/** What look.build adds to one row of the trunk at height y: [half width, front, back], all outward. */
export function buildOf(D, F) {
  if (!F) return null; const { span = 0, chest = 0, waist = 0, hips = 0, bust = 0, belly2 = 0, seat = 0, stoop = 0 } = F, T = D.neckY, pit = D.chestY + (D.her ? .02 : .04), mid = D.spineY + (D.her ? .03 : .06), hip = D.hipY + .01, soft = (y) => ss(T + .008, T - .085, y);
  return (y) => {
    const s = soft(y), up = ss(mid - .02, pit + .02, y) * s, c = chest * bell(y - pit, .13) * s, w = waist * bell(y - mid, .095), h = hips * ss(mid + .03, hip, y);
    return [span * up + c * .7 + w + h, c + w * .85 + h * .55 + bust * bell(y - pit, .072) * s + belly2 * bell(y - (hip + .075), .085), c * .8 + w * .55 + h * .5 + seat * bell(y - (hip - .02), .10) + stoop * bell(y - (pit + .105), .085) * ss(T + .03, T - .03, y)];
  };
}
