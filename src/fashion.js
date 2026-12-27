// MORE WAYS TO LOOK LIKE NOBODY ELSE. Hair, beards, hats, marks on a face, printed cloth and things to carry that joined the wardrobe last. wear.js hands over its tools and mixes these in
// with its own, so a look asks for them by the same fields as for everything else.
//   hairStyle  'afro' | 'mohawk' | 'ringlets' | 'puffs' | 'pigtails' | 'spacebuns' | 'bowl' | 'slick' | 'undercut' | 'mullet' | 'pompadour' | 'spikes' | 'pixie' | 'combover' | 'receding' | 'beehive' | 'shag' | 'sidecut' | 'finger' | 'curtain' | 'waves' | 'twins'
//              (the last three go on down the back: behind() in wear.js)
//   hat        'cowboy' | 'trapper' | 'visor' | 'newsboy' | 'bowler' | 'cloche' | 'wrap' | 'slouch' | 'bandana' | 'muffs'
//   beardCut   'goatee' | 'long' | 'chops' | 'strap'      moustache   true | 'handlebar' | 'walrus' | 'pencil'
//   marks      { freckles: colour, mole: [x, y], scar: [[x, y], ...], plaster: [x, y, turn], hoops | studs | drops: colour, patch: colour (over the left eye), lines: 0..1 (how much a face has seen), lids: colour }
//   print      { cols, r, gap, petals, from, to }  dots or flowers on the cloth, between two heights
//   bib        colour: dungarees, with waist and skirt for their lower half      bumbag, mat, board, tube   carried      pearls, chain, kerchief   round the neck      buckle   colour of a leather belt
import { PAL } from './style.js';
import { ring, mix, rng } from './kit.js';

const PI = Math.PI, TAU = PI * 2, HALF = PI / 2;

export function fashion(K) {
  const { curve, lerp, ss, bell, add, unit, cross, worn, lock, patch, densify, strap, girth, neckRings, hairShell, peak, aside, CROWN, NAPE, SWEPT, LOOSE, frontOf, backOf, brim, ribbon, scalp, taper } = K, open = { capStart: false, capEnd: false };
  const soft = (lod) => (lod ? [0, .4, .8, 1] : [0, .14, .34, .58, .84, 1]), fine = (lod) => (lod ? [0, .3, .7, 1] : [0, .08, .18, .30, .42, .55, .68, .84, 1]), N = (lod) => (lod ? 10 : 30), gl = { gloss: .05 };
  const on = (H, a, v, t) => { const p = H.form(a, v); return add(p, unit([p[0], p[1] - .125, p[2] + .01]), t); };
  const near = (col, alt) => [mix(col, alt, .24), mix(col, alt, .46), mix(col, alt, .10)], cut = (H, col) => mix(H.tone.skin, col, .62); // hair cut so short that the skin shows
  /** A ball of hair, knobbly. */
  const puff = (b, x, y, z, r, lod, k = .07) => { const n = lod ? 7 : 20, m = lod ? 4 : 11; b.loft(Array.from({ length: m + 1 }, (_, i) => { const t = lerp(.12, PI - .12, i / m); return Array.from({ length: n }, (_, j) => { const a = j / n * TAU, q = r * (1 + (lod ? 0 : k * Math.cos(5 * a + 4 * t) * Math.sin(6 * t + a))); return [x + Math.cos(a) * Math.sin(t) * q, y - Math.cos(t) * q, z + Math.sin(a) * Math.sin(t) * q]; }); })); };
  /** A crest from the brow over the crown to the nape: from, to = angles in the plane of the nose (0 = straight ahead), high(u), wide(u). */
  const crest = (b, H, lod, from, to, high, wide) => { const m = lod ? 6 : 22; b.loft(Array.from({ length: m + 1 }, (_, i) => { const u = i / m, e = lerp(from, to, u), d = [0, Math.sin(e), Math.cos(e)], p = scalp(H, d, -.004), n = unit([0, p[1] - .140, p[2] + .008]), h = high(u) + .004, w = wide(u); return [[-1, 0], [-.92, .35], [-.62, .82], [0, 1], [.62, .82], [.92, .35], [1, 0], [0, -.05]].map(([x, y]) => add([x * w, p[1], p[2]], n, y * h)); })); };

  const hair = {
    afro(b, H, lod, col) { b.paint(col); hairShell(b, H.form, [[0, .188], [.5, .186], [.8, .168], [1, .120], [1.25, .070], [1.7, .045], [PI, .030]], (u, d) => .010 + .048 * ss(0, .30, u) + .006 * ss(.8, 2, d) + (lod ? 0 : .0030 * Math.cos(7 * d + 12 * u) * Math.cos(17 * u)), lod ? 11 : 40, lod ? [0, .15, .4, .7, 1] : Array.from({ length: 17 }, (_, i) => (i / 16) ** 1.3)); },
    mohawk(b, H, lod, col, alt) {
      b.paint(mix(H.tone.skin, PAL.umber, .34)); hairShell(b, H.form, NAPE, (u) => .0026 + .0008 * ss(.02, .5, u), N(lod), soft(lod)); const T = near(col, alt);
      b.paint(col); crest(b, H, lod, .72, PI + .28, (u) => .038 * Math.sqrt(Math.sin(PI * lerp(.08, .97, u))), (u) => .0150 - .004 * u); if (lod) return;
      for (let i = 0; i < 19; i++) { const e = lerp(.70, PI + .26, i / 18), d = [0, Math.sin(e), Math.cos(e)], p = scalp(H, d, .004), n = unit([0, p[1] - .14, p[2] + .008]), l = .066 * Math.sqrt(Math.sin(PI * lerp(.12, .95, i / 18))) * (i % 2 ? 1 : .88), t = [0, -n[2], n[1]], x = i % 2 ? .003 : -.003; b.paint(T[i % 3], gl); b.tube([[x, p[1], p[2]], add(add([x, p[1], p[2]], n, l * .55), t, -.002), add(add([x, p[1], p[2]], n, l), t, -.012)], taper([.0135, .0115, .0012]), 7); }
    },
    ringlets(b, H, lod, col, alt) { // a mop of small round curls
      const T = near(col, alt); b.paint(col); hairShell(b, H.form, [[0, .188], [.45, .188], [.8, .176], [1.0, .146], [1.15, .112], [1.4, .104], [1.8, .080], [2.4, .036], [PI, .026]], (u) => .008 + .012 * ss(0, .4, u), N(lod), soft(lod)); const n = lod ? 18 : 104;
      for (let i = 0; i < n; i++) { const g = i * 2.39996, y = lerp(.98, -.62, i / (n - 1)), r = Math.sqrt(1 - y * y), d = [Math.cos(g) * r, y, Math.sin(g) * r]; if (d[2] > .05 && y < lerp(.50, -.05, ss(.75, .05, d[2]))) continue; const p = scalp(H, d, .017 + .003 * Math.sin(i * 2.3)); b.paint(T[i % 3], gl); b.ball({ r: (lod ? .030 : .0200) + .004 * Math.sin(i * 3.7), sy: .88, x: p[0], y: p[1], z: p[2], seg: lod ? 5 : 9, rows: lod ? 3 : 6 }); }
    },
    puffs(b, H, lod, col, alt) { b.paint(col); hairShell(b, H.form, SWEPT, (u) => .0036 + .0030 * ss(0, .5, u), N(lod), soft(lod)); for (const s of [1, -1]) { const p = scalp(H, [s * .74, .62, -.20], .026); b.paint(col); puff(b, ...p, .043, lod); if (!lod) { const q = scalp(H, [s * .74, .62, -.20], .002); b.paint(alt); b.at({ x: q[0], y: q[1], z: q[2], rz: -s * .85 }, () => b.lathe([[.012, -.004], [.0185, -.002], [.0185, .005], [.012, .007]], 12)); } } },
    spacebuns(b, H, lod, col, alt) { const T = near(col, alt); b.paint(col); hairShell(b, H.form, SWEPT, (u) => .0040 + .0040 * ss(0, .5, u), N(lod), soft(lod)); for (const s of [1, -1]) { const p = scalp(H, [s * .60, .92, -.22], .012); b.paint(T[s > 0 ? 0 : 2], gl); b.at({ x: p[0], y: p[1], z: p[2], rz: -s * .55 }, () => { b.ball({ r: .0275, sy: .84, seg: lod ? 6 : 18, rows: lod ? 4 : 10 }); if (!lod) { b.paint(T[1], gl); b.tube(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * TAU * 1.6, r = lerp(.0275, .008, i / 14); return [Math.cos(a) * r, lerp(-.004, .026, i / 14), Math.sin(a) * r]; }), .0040, 5); } }); if (!lod) { b.paint(T[1], gl); lock(b, [on(H, HALF - s * .72, .182, .005), on(H, HALF - s * .90, .150, .0070), on(H, HALF - s * 1.02, .112, .0060), on(H, HALF - s * 1.02, .078, .0030)], .014, .005, 6); } } },
    pigtails(b, H, lod, col, alt) {
      const T = near(col, alt), w = H.form(0, .118)[0] / .0715; b.paint(col); hairShell(b, H.form, SWEPT, (u, d) => .0044 + .0042 * ss(0, .5, u) - .0022 * bell(d - PI, .18), N(lod), soft(lod));
      for (const s of [1, -1]) { b.paint(T[s > 0 ? 0 : 2], { gloss: .06 }); lock(b, [[s * .066 * w, .128, -.050], [s * .094 * w, .128, -.056], [s * .114 * w, .090, -.056], [s * .114 * w, .040, -.046], [s * .102 * w, -.006, -.034]], .044, .026, lod ? 4 : 9); if (lod) continue; b.paint(alt); b.at({ x: s * .082 * w, y: .129, z: -.053, rz: -s * 1.35 }, () => b.lathe([[.011, -.005], [.0170, -.003], [.0170, .004], [.011, .006]], 12)); b.paint(T[1], gl); lock(b, [scalp(H, [s * .07, 1, .36], .004), scalp(H, [s * .62, .82, .36], .0085), scalp(H, [s, .30, .06], .0085), scalp(H, [s * .92, .02, -.40], .0060)], .034, .0060, 7); }
    },
    bowl(b, H, lod, col, alt) {
      b.paint(col); const E = curve([[0, .163], [.75, .160], [1.0, .150], [1.35, .118], [2.0, .098], [PI, .086]]); worn(b, H.form, E, [[0, -.003], [0, .0105], [.04, .0140], [.22, .0165], [.50, .0160], [.80, .0135], [1, .0120]].slice(lod ? 1 : 0), N(lod)); if (lod) return;
      const T = near(col, alt); for (let i = 0; i < 15; i++) { const a = HALF + lerp(-PI * .93, PI * .93, i / 14), lo = E(aside(a))[0]; b.paint(T[i % 3], gl); lock(b, [on(H, a, .228, .012), on(H, a, lerp(.226, lo, .45), .0155), on(H, a, lerp(.226, lo, .80), .0150), on(H, a, lo + .001, .0118)], .030, .0060, 5); }
    },
    slick(b, H, lod, col, alt, hatted) {
      b.paint(col, { gloss: .22 }); hairShell(b, H.form, SWEPT, (u) => .0036 + .0040 * ss(0, .4, u), N(lod), soft(lod)); if (lod || hatted) return; const T = near(col, alt);
      for (let i = 0; i < 9; i++) { const a = HALF + (i - 4) * .235, x = Math.cos(a); b.paint(T[i % 3], { gloss: .26 }); lock(b, [on(H, a, .188 - .010 * Math.abs(x), .0045), scalp(H, [x * .92, .80, .50], .0085), scalp(H, [x * .85, 1, -.10], .0090), scalp(H, [x * .70, .55, -.75], .0080), scalp(H, [x * .45, -.25, -1], .0070), scalp(H, [x * .30, -.62, -1], .0045)], .030, .0055, 8); }
    },
    undercut(b, H, lod, col, alt) { // nothing but shadow at the sides, everything on top laid over to one side
      const T = near(col, alt); b.paint(cut(H, col)); hairShell(b, H.form, NAPE, (u) => .0026 + .0010 * ss(.02, .5, u), N(lod), soft(lod));
      b.paint(col); worn(b, H.form, curve([[0, .196], [.6, .200], [1.0, .204], [PI, .196]]), [[0, -.003], [.06, .010], [.35, .0155], [.7, .0165], [1, .0165]], N(lod)); if (lod) return;
      for (let i = 0; i < 7; i++) { const z = lerp(.066, -.062, i / 6), k = 1 - .5 * (z / .1) ** 2; b.paint(T[i % 3], { gloss: .08 }); lock(b, [scalp(H, [.052, .080, z], .010), scalp(H, [.016, .100, z * 1.05], .020), scalp(H, [-.030, .092, z + .006], .021), scalp(H, [-.066 * k, .064, z + .008], .017), scalp(H, [-.082 * k, .040, z + .010], .0110)], .034, .0105, 7); }
    },
    mullet(b, H, lod, col, alt, hatted) {
      const T = near(col, alt); b.paint(col); hairShell(b, H.form, [[0, .176], [.5, .180], [.8, .174], [1.0, .148], [1.2, .120], [1.5, .118], [1.8, .080], [2.3, .020], [PI, .004]], (u, d) => .0078 + .0070 * ss(0, .4, u) + .007 * ss(1.7, 2.7, d) * ss(.6, .05, u), N(lod), soft(lod));
      for (const [i, q] of (lod ? [-.35, .35] : [-.80, -.42, 0, .42, .80]).entries()) { const a = -HALF + q; b.paint(T[i % 3], gl); const P = (y, o) => { const p = on(H, a, Math.max(.022, y), o); return [p[0], y, p[2]]; }; lock(b, [P(.150, .010), P(.090, .017), P(.035, .019), P(-.008, .026 + .006 * (1 - Math.abs(q)))], lod ? .066 : .040, .015, lod ? 3 : 7); }
      if (!lod && !hatted) for (const [i, x] of [-.048, -.022, .004, .030, .052].entries()) { b.paint(T[(i + 1) % 3], gl); lock(b, [scalp(H, [x, .1, .01], .012), scalp(H, [x * 1.1, .09, .055], .0135), scalp(H, [x * 1.15, .062, .085], .0125), scalp(H, [x * 1.1 + .004, .036, .094], .0085)], .030, .0075, 5); }
    },
    pompadour(b, H, lod, col, alt, hatted) {
      const T = near(col, alt), up = hatted ? 0 : 1; b.paint(col, { gloss: .16 }); hairShell(b, H.form, SWEPT, (u, d) => .0036 + .0050 * ss(0, .4, u) + up * .034 * ss(.95, .25, d) * ss(0, .12, u) * ss(.80, .30, u), N(lod), lod ? [0, .15, .4, 1] : [0, .06, .14, .24, .38, .56, .78, 1]); if (lod || hatted) return;
      for (let i = 0; i < 7; i++) { const x = (i - 3) * .165, k = 1 - (x / .8) ** 2; b.paint(T[i % 3], { gloss: .20 }); lock(b, [on(H, HALF - x * 1.05, .186, .004), scalp(H, [x, .38, .95], .024 + .010 * k), scalp(H, [x, .72, .72], .036 + .008 * k), scalp(H, [x, .98, .22], .030 + .004 * k), scalp(H, [x, .92, -.35], .017), scalp(H, [x * .9, .45, -.85], .0095), scalp(H, [x * .7, -.05, -1], .0070)], .032, .0085, 11); }
    },
    spikes(b, H, lod, col, alt) {
      const T = near(col, alt); b.paint(col); hairShell(b, H.form, NAPE, (u) => .0028 + .0085 * ss(.05, .6, u), N(lod), soft(lod)); const n = lod ? 9 : 44;
      for (let i = 0; i < n; i++) { const g = i * 2.39996, y = lerp(.99, .30, i / (n - 1)), r = Math.sqrt(1 - y * y), d = [Math.cos(g) * r, y, Math.sin(g) * r + .06], p = scalp(H, d, .002), u = unit([p[0], p[1] - .115, p[2] + .02]), l = .040 + .008 * Math.sin(i * 5.1), t = [u[0] * .1, .25, u[2] * .1 + .30]; if (d[2] > .5 && d[1] < .50) continue; b.paint(T[i % 3], gl); b.tube([p, add(add(p, u, l * .5), t, .003), add(add(p, u, l), t, .016)], taper([lod ? .020 : .0135, lod ? .014 : .0100, .0010]), lod ? 4 : 6); }
    },
    pixie(b, H, lod, col, alt, hatted) {
      const T = near(col, alt); b.paint(col); hairShell(b, H.form, [[0, .176], [.45, .178], [.8, .164], [1.0, .128], [1.15, .096], [1.35, .112], [1.6, .112], [1.95, .076], [2.4, .022], [PI, .012]], (u, d) => .0046 + .0090 * ss(.02, .45, u) + .003 * ss(1.4, 2.4, d) * ss(.7, .3, u), N(lod), soft(lod)); if (lod || hatted) return;
      for (const [i, P] of [[[.034, .100, .03], [.004, .094, .060], [-.036, .066, .080], [-.066, .030, .066]], [[.036, .100, .00], [-.006, .100, .034], [-.050, .072, .058], [-.078, .024, .044]], [[.036, .100, -.03], [-.014, .102, -.002], [-.062, .070, .022], [-.084, .010, .014]], [[.040, .098, .03], [.060, .070, .050], [.076, .030, .040], [.080, -.012, .026]], [[.044, .094, -.02], [.074, .060, .000], [.086, .010, -.006], [.082, -.034, -.010]], [[.01, .102, -.03], [.014, .072, -.080], [.010, .010, -.108], [.004, -.060, -.100]], [[.03, .098, -.04], [.052, .060, -.074], [.052, .000, -.090], [.040, -.060, -.092]], [[-.02, .100, -.04], [-.044, .060, -.080], [-.048, .000, -.094], [-.038, -.060, -.092]]].entries()) { b.paint(T[i % 3], gl); lock(b, P.map((d, k) => scalp(H, d, [.010, .0145, .0130, .0075][k])), .036, .0085, 6); }
    },
    combover(b, H, lod, col, alt) {
      b.paint(col); worn(b, H.form, curve([[0, .205], [.85, .202], [1.02, .168], [1.10, .148], [1.20, .113], [1.40, .113], [1.50, .134], [1.75, .136], [1.95, .104], [2.30, .030], [2.70, .002], [PI, 0]]), [[0, -.004], [.04, .0040], [.30, .0070], [.65, .0060], [.92, .0030], [1, -.004]].map(([u, t]) => [u, (d) => lerp(-.005, t, ss(.86, 1.06, d))]), N(lod), { top: (lo) => Math.max(lo + .002, .196), capEnd: false });
      const T = near(col, alt); for (let i = 0; i < (lod ? 2 : 6); i++) { const z = lerp(.052, -.040, i / (lod ? 1 : 5)); b.paint(T[i % 3], { gloss: .10 }); lock(b, [scalp(H, [.078, .036, z * .7], .003), scalp(H, [.052, .080, z], .0035), scalp(H, [0, .100, z * 1.15 + .004], .0040), scalp(H, [-.050, .080, z + .008], .0035), scalp(H, [-.078, .034, z * .8], .0022)], lod ? .034 : .0190, .0030, lod ? 3 : 7); }
    },
    receding(b, H, lod, col, alt) { // gone at both temples, a tongue left in the middle
      b.paint(col); const L = [[0, .204], [.18, .207], [.42, .223], [.70, .214], [.92, .182], [1.08, .150], [1.20, .114], [1.40, .113], [1.50, .134], [1.75, .136], [1.95, .104], [2.30, .030], [2.70, .002], [PI, 0]]; hairShell(b, H.form, L, (u) => .0030 + .0055 * ss(.05, .7, u), N(lod), soft(lod)); if (lod) return; const T = near(col, alt);
      for (const [i, x] of [-.030, 0, .030].entries()) { b.paint(T[i], gl); lock(b, [scalp(H, [x * .5, .100, .044], .003), scalp(H, [x, .102, .010], .0075), scalp(H, [x * 1.2, .080, -.050], .0075), scalp(H, [x, .020, -.100], .0060)], .030, .0060, 6); }
    },
    beehive(b, H, lod, col, alt, hatted) {
      const T = near(col, alt); b.paint(col); const hi = hatted ? 0 : 1; hairShell(b, H.form, SWEPT, (u, d) => .0050 + .005 * ss(0, .3, u) + hi * .056 * ss(.12, .75, u), N(lod), fine(lod)); if (lod || hatted) return;
      for (let i = 0; i < 5; i++) for (const s of [1, -1]) { const y = .196 + i * .0215, r = [.082, .083, .078, .066, .046][i]; b.paint(T[(i + (s > 0 ? 0 : 1)) % 3], { gloss: .08 }); b.tube(Array.from({ length: 11 }, (_, k) => { const a = HALF + s * (k / 10) * PI * 1.04; return [Math.cos(a) * r * 1.02, y + .010 * Math.cos(a * 2) + .012 * k / 10, -.014 + Math.sin(a) * r * 1.12]; }), taper([.004, .010, .012, .012, .012, .012, .012, .012, .012, .010, .004]), 6); }
    },
    shag(b, H, lod, col, alt, hatted) {
      const T = near(col, alt); b.paint(col); hairShell(b, H.form, [[0, .168], [.5, .172], [.8, .150], [1, .100], [1.25, .050], [1.7, .012], [PI, .004]], (u, d) => .0070 + .0110 * ss(0, .45, u), N(lod), soft(lod)); const n = lod ? 8 : 26;
      for (let i = 0; i < n; i++) { const a = HALF + (i % 2 ? 1 : -1) * lerp(.10, PI, ((i * .618) % 1)), d = aside(a), layer = i % 3; if (hatted && d < 1.0) continue; const c = Math.cos(a), s = Math.sin(a), low = d < .75 ? lerp(.158, .150, d) : lerp(.060, -.012, ss(.75, 1.8, d)) + layer * .030, k = 1.09 + .06 * layer / 2; b.paint(T[i % 3], gl); const P = (v, o) => { const p = H.form(a, Math.max(.03, v)), l = Math.hypot(p[0], p[2]) || 1; return [p[0] + p[0] / l * o, v, p[2] + p[2] / l * o]; }; lock(b, [scalp(H, [c * .5, 1, s * .5], .015), scalp(H, [c, .42, s], .021), P(lerp(.17, low, .45), .021 + .003 * layer), P(low, .017 + .008 * (d > .75 ? 1 : 0))], lod ? .066 : .040, .0095, lod ? 3 : 6); }
    },
    sidecut(b, H, lod, col, alt) { // shorn over the left ear, long over the right
      const T = near(col, alt), side = (a) => ss(.45, -.10, Math.cos(a)); b.paint(cut(H, col)); hairShell(b, H.form, NAPE, () => .0027, N(lod), soft(lod)); b.paint(col); worn(b, H.form, curve(LOOSE), [[0, (d, a) => lerp(-.006, .010, side(a))], [.25, (d, a) => lerp(-.005, .014, side(a))], [.55, (d, a) => lerp(-.004, .016, ss(.75, .1, Math.cos(a)))], [.8, (d, a) => lerp(.004, .016, ss(1, .3, Math.cos(a)))], [1, .015]], N(lod));
      const F = [[.36, 2.46, .050], [.12, 2.76, .030], [-.16, 3.06, .012], [-.46, 3.52, .014], [-.74, 4.04, .020]];
      F.forEach(([z, a, low], i) => { if (lod && i % 2) return; b.paint(T[i % 3], { gloss: .07 }); const P = (y, o) => { const p = on(H, a, Math.max(.03, y), o); return [p[0], y, p[2]]; }; lock(b, [scalp(H, [.52, 1, z], .008), scalp(H, [-.10, 1, z], .0165), scalp(H, [-.72, .72, z * .9], .0175), P(.150, .0165), P(.090, .0165), P(low, .0200), P(low - .042, .0170)], lod ? .072 : .054, .0095, lod ? 4 : 11); });
    },
    finger(b, H, lod, col, alt) { // laid in waves against the head, ending at the cheekbone
      b.paint(col, { gloss: .20 }); hairShell(b, H.form, [[0, .184], [.4, .176], [.75, .150], [1.0, .092], [1.15, .064], [1.5, .058], [2.2, .040], [PI, .030]], (u, d) => .0075 + .0045 * ss(0, .5, u) + (lod ? 0 : .0042 * Math.sin(u * 27 + 2.2 * Math.sin(d * 3))), lod ? 11 : 36, lod ? [0, .4, .8, 1] : Array.from({ length: 21 }, (_, i) => i / 20));
    },
    curtain(b, H, lod, col, alt) { // parted in the middle, straight down past both cheeks
      const T = near(col, alt); b.paint(col); hairShell(b, H.form, LOOSE, (u, d) => .0070 + .0030 * ss(.1, .6, u) + .005 * ss(1.2, 2.2, d) * ss(.7, .1, u), N(lod), soft(lod));
      for (const s of [1, -1]) for (const [i, [z, a, low, w]] of [[.40, 1.02, -.018, .040], [.10, 1.36, -.034, .050], [-.24, 1.72, -.046, .054]].entries()) { if (lod && i === 1) continue; b.paint(T[(i + (s > 0 ? 0 : 1)) % 3], { gloss: .06 }); const P = (y, o) => { const p = on(H, HALF - s * a, Math.max(.055, y), o); return [p[0], y, p[2]]; }; lock(b, [scalp(H, [s * .05, 1, z], .004), scalp(H, [s * .52, .88, z], .0110), scalp(H, [s * .96, .46, z * .8], .0125), P(.150, .0125), P(.095, .0130), P(lerp(.09, low, .5), .0110), P(low, .0070)], lod ? w * 1.4 : w, .0080, lod ? 4 : 11); }
    },
    waves(b, H, lod, col, alt, hatted) { // the front of it; the rest lies on the back
      b.paint(col); hairShell(b, H.form, LOOSE, (u, d) => .0110 + .0060 * ss(.1, .6, u) + .007 * ss(1.2, 2.2, d) * ss(.7, .1, u) + (lod ? 0 : .0020 * Math.sin(22 * u + 3 * d)), N(lod), fine(lod)); if (lod && hatted) return; const w = H.form(0, .118)[0] / .0715, T = near(col, alt);
      const L = [[1, .044, 0], [-1, .044, 0], [1, .054, -.034], [-1, .054, -.034]]; L.forEach(([s, k, z], i) => { if (lod && i > 1) return; b.paint(T[i % 3], { gloss: .06 }); const P = hatted ? [] : [scalp(H, [s * .07, 1, .34 + z * 9], .006), scalp(H, [s * .55, .85, .34 + z * 9], .0145), scalp(H, [s * .92, .42, .30 + z * 9], .0175)]; for (let j = 0; j <= 7; j++) { const u = j / 7, y = lerp(hatted ? .172 : .150, -.062, u), sway = .0060 * Math.sin(j * 1.9 + i); P.push([s * (.0835 - .004 * u + sway) * w, y, .034 + z - .012 * u + .005 * Math.cos(j * 1.9)]); } lock(b, P, k, .0135, lod ? 5 : 14); });
    },
    twins(b, H, lod, col, alt) { // parted down the middle, for two braids
      b.paint(col); hairShell(b, H.form, SWEPT, (u, d) => .0046 + .0044 * ss(0, .5, u) - .0024 * bell(Math.min(d, PI - d), .12), N(lod), soft(lod)); if (lod) return; const T = near(col, alt); for (const s of [1, -1]) for (const [i, z] of [.030, -.018].entries()) { b.paint(T[i], gl); lock(b, [scalp(H, [s * .07, 1, z * 12], .004), scalp(H, [s * .62, .80, z * 12], .0085), scalp(H, [s, .22, z * 5 - .10], .0085), scalp(H, [s * .86, -.28, -.62], .0080), scalp(H, [s * .46, -.60, -.90], .0050)], .040, .0065, 8); }
    },
  };

  // ───────────────────────── hats ─────────────────────────
  const hats = {
    cowboy(b, H, lod, col, trim, g) { // sides rolled up, the crown pinched
      const n = lod ? 12 : 34, dent = (d) => bell(d - .62, .34), top = (d, a) => bell(Math.cos(a), .35); b.paint(col);
      worn(b, H.form, CROWN, [[0, .002], [0, .009 + g], [.30, (d) => .014 + g], [.56, (d) => .026 + g - dent(d) * .008], [.78, (d) => .040 + g - dent(d) * .016], [.92, (d, a) => .042 + g - .010 * top(d, a)], [1, .024 + g]].slice(lod ? 1 : 0), n);
      brim(b, H.form, CROWN, lod, (a) => .058 + .012 * Math.abs(Math.sin(a)), (a) => .016 * Math.abs(Math.sin(a)) - .034 * Math.abs(Math.cos(a)) ** 1.5, g); ribbon(b, H.form, trim, g, .016, n);
    },
    trapper(b, H, lod, col, trim, g) { // fur over the brow and down over both ears
      const n = lod ? 11 : 32, fur = (d, a) => (lod ? 0 : .0026 * Math.cos(13 * a) * Math.cos(9 * d)), E = curve([[0, .172], [.7, .166], [1.0, .120], [1.25, .062], [1.75, .050], [2.1, .086], [PI, .088]]);
      b.paint(col); worn(b, H.form, CROWN, [[.10, .012 + g], [.40, .022 + g], [.75, .024 + g], [1, .020 + g]], n);
      b.paint(trim); worn(b, H.form, E, [[0, .002], [0, .016 + g], [.12, (d, a) => .026 + g + fur(d, a)], [.5, (d, a) => .028 + g + fur(d + 1, a)], [.88, (d, a) => .027 + g + fur(d + 2, a) * .3], [1, .024 + g], [1, .006 + g]], n, { top: (lo) => Math.max(lo + .040, .172), capEnd: false });
      worn(b, H.form, curve([[0, .176], [.8, .170], [1.0, .160], [PI, .150]]), [[0, .008 + g], [.05, (d, a) => lerp(.020, .034 + fur(d, a), ss(1.1, .8, d)) + g], [.5, (d, a) => lerp(.022, .038 + fur(d + 1, a), ss(1.1, .8, d)) + g], [1, .018 + g]], n, { top: (lo) => lo + .046, capEnd: false });
    },
    visor(b, H, lod, col, trim) { const n = lod ? 10 : 30; b.paint(col); worn(b, H.form, curve([[0, .172], [1.0, .164], [1.6, .154], [PI, .140]]), [[0, .002], [0, .0150], [.5, .0180], [1, .0165], [1, .004]], n, { top: (lo) => lo + .030, capEnd: false }); b.paint(trim); peak(b, (a, v) => on(H, a, v, .012), CROWN, .066, .008, lod); },
    newsboy(b, H, lod, col, trim, g) { // eight soft panels and a button
      const n = lod ? 12 : 32, c = (a) => (lod ? 0 : .0034 * Math.abs(Math.cos(4 * a))); b.paint(col); worn(b, H.form, CROWN, [[0, .002], [0, .008 + g], [.14, (d, a) => .024 + g + .008 * ss(2.2, .2, d) + c(a)], [.36, (d, a) => .035 + g + .006 * ss(2.2, .2, d) + c(a)], [.62, (d, a) => .032 + g + c(a)], [.86, (d, a) => .021 + g + c(a) * .5], [1, .014 + g]].slice(lod ? 1 : 0), n);
      b.paint(trim); peak(b, H.form, CROWN, .046, .008, lod); if (!lod) b.ball({ r: .008, sy: .6, y: .252 + g, z: -.013, seg: 10, rows: 6 });
    },
    bowler(b, H, lod, col, trim, g) { const n = lod ? 12 : 34; b.paint(col, { gloss: .12 }); worn(b, H.form, CROWN, [[0, .002], [0, .010 + g], [.25, .016 + g], [.55, .026 + g], [.80, .033 + g], [.93, .034 + g], [1, .032 + g]].slice(lod ? 1 : 0), n); brim(b, H.form, CROWN, lod, (a) => .030 + .006 * Math.abs(Math.sin(a)), (a) => .004 - .016 * Math.abs(Math.cos(a)), g); ribbon(b, H.form, trim, g, .017, n); },
    cloche(b, H, lod, col, trim, g) { // a bell of felt, low over the brow
      const n = lod ? 12 : 34, E = curve([[0, .166], [.8, .150], [1.2, .108], [2.0, .078], [PI, .070]]); b.paint(col); worn(b, H.form, E, [[0, .003], [0, .026 + g], [.06, .022 + g], [.18, .0165 + g], [.45, .0185 + g], [.80, .0190 + g], [1, .0170 + g]], n);
      b.paint(trim); worn(b, H.form, (d) => { const e = E(d); return [e[0] + .016]; }, [[0, .012 + g], [0, .0195 + g], [1, .0205 + g], [1, .012 + g]], n, { top: (lo) => lo + .022, capEnd: false }); if (lod) return; for (let i = 0; i < 5; i++) { const a = -.12 + i / 5 * TAU, p = on(H, .16, .158, .030 + g); b.at({ x: p[0], y: p[1], z: p[2], ry: HALF - .16, rz: a }, () => b.ball({ r: 1, x: .012, sx: .013, sy: .008, sz: .005, seg: 8, rows: 5 })); }
    },
    wrap(b, H, lod, col, trim) { // a long cloth wound high and knotted in front
      const n = lod ? 12 : 32, E = curve([[0, .182], [.6, .170], [1.0, .142], [1.35, .104], [2.0, .080], [PI, .074]]), T = [col, mix(col, trim, .45), mix(col, trim, .2)]; b.paint(col); worn(b, H.form, E, [[0, .003], [0, .012], [.12, .020], [.40, .034], [.66, .050], [.86, .056], [1, .046]].slice(lod ? 1 : 0), n); if (lod) return;
      for (let i = 0; i < 6; i++) for (const s of [1, -1]) { const y = .186 + i * .012; b.paint(T[(i + (s > 0 ? 0 : 1)) % 3]); lock(b, [on(H, HALF, y + .006, .024 + i * .006), on(H, HALF - s * .55, y - .004, .025 + i * .006), on(H, HALF - s * 1.2, y - .024, .025 + i * .006), on(H, HALF - s * 2.0, y - .046, .023 + i * .005), on(H, HALF - s * 2.8, y - .052, .020 + i * .005)], .034, .011, 9); }
      b.paint(trim); b.at({ y: .226, z: .098, rx: -.5 }, () => { b.ball({ r: .021, sz: .8, seg: 14, rows: 9 }); for (const s of [1, -1]) lock(b, [[s * .008, .004, 0], [s * .030, .026, .004], [s * .050, .036, -.006]], .030, .012, 5); });
    },
    slouch(b, H, lod, col, trim, g) { // knitted, with too much of it at the back
      const n = lod ? 11 : 32, E = curve([[0, .172], [.7, .164], [1.4, .140], [2.2, .108], [PI, .094]]), back = (a) => ss(.3, -1, Math.sin(a)); b.paint(col); worn(b, H.form, E, [[.05, .010 + g], [.25, (d, a) => .016 + g + .016 * back(a)], [.50, (d, a) => .020 + g + .040 * back(a) + (lod ? 0 : .0018 * Math.cos(16 * a))], [.75, (d, a) => .024 + g + .044 * back(a) + (lod ? 0 : .0018 * Math.cos(16 * a))], [.92, (d, a) => .026 + g + .026 * back(a)], [1, .022 + g]], n);
      b.paint(trim); worn(b, H.form, E, [[0, .003], [0, .013 + g], [.5, .0175 + g], [1, .0150 + g], [1, .006]], n, { top: (lo) => lo + .030, capEnd: false });
    },
    bandana(b, H, lod, col, trim, g) { // tied over the head, the knot at the nape
      const n = lod ? 10 : 30, E = curve([[0, .184], [.8, .172], [1.3, .140], [2.0, .110], [PI, .100]]); b.paint(col); worn(b, H.form, E, [[0, .002], [0, .0080 + g], [.4, .0115 + g], [.8, .0120 + g], [1, .0115 + g]].slice(lod ? 1 : 0), n); if (lod) return;
      b.paint(trim); worn(b, H.form, E, [[0, .0084 + g], [.5, .0104 + g], [1, .0104 + g], [1, .008 + g]], n, { top: (lo) => lo + .008, capEnd: false }); b.paint(col); const k = on(H, -HALF, .108, .014 + g); b.ball({ r: .014, x: 0, y: k[1], z: k[2], seg: 10, rows: 7 }); for (const s of [1, -1]) lock(b, [[s * .004, k[1], k[2]], [s * .022, k[1] - .020, k[2] - .010], [s * .034, k[1] - .058, k[2] - .008]], .024, .006, 5);
    },
    muffs(b, H, lod, col, trim) { const w = H.form(0, .107)[0] / .0712; b.paint(trim, { gloss: .2 }).tube(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI; return [Math.cos(a) * .088 * w, .118 + Math.sin(a) * .146, -.014]; }), lod ? .006 : .0050, lod ? 4 : 7); b.paint(col); for (const s of [1, -1]) puff(b, s * .092 * w, .112, -.012, .036, lod, .05); },
  };

  // ───────────────────────── beards ─────────────────────────
  const chinAt = (H, q, y, o) => on(H, HALF + q, y, o);
  const beards = {
    goatee(b, H, lod, t, col) { // round at the bottom, as wide as the mouth
      const n = lod ? 5 : 17, R = [], z0 = chinAt(H, 0, .020, 0)[2]; for (let i = 0; i < n; i++) { const u = lerp(-1, 1, i / (n - 1)), q = u * .44, e = Math.sqrt(1 - .93 * u * u), top = H.low + .0405, X = chinAt(H, q, .030, 0)[0], f = z0 - .010 * u * u; R.push([chinAt(H, q, top, -.003), chinAt(H, q, top - .003, t * .5 * e), chinAt(H, q, .030, t * .95 * e), [X * .98, .014 - .004 * e, f + t * 1.25 * e], [X * .88, .004 - .016 * e, f + t * 1.05 * e - .001], [X * .74, .002 - .023 * e, f + t * .2 - .008], [X * .74, .004 - .008 * e, f - .024]]); } b.paint(col).loft(R);
    },
    /** A full beard that goes on where the chin ends. */
    long(b, H, lod, t, col) {
      K.curveBeard(b, H, lod, t, col); const n = lod ? 7 : 20, p0 = H.form(HALF, .020), z = p0[2], w = H.form(0, .030)[0] * .86, rows = lod ? [[.030, 1, .0], [-.020, .84, .010], [-.080, .22, .016]] : [[.034, .92, -.004], [.016, 1, .0], [-.010, .94, .008], [-.036, .78, .014], [-.060, .54, .017], [-.080, .28, .017], [-.092, .08, .014]]; b.paint(col);
      b.loft(rows.map(([y, k, f]) => Array.from({ length: n }, (_, j) => { const a = j / n * TAU, c = Math.cos(a), s = Math.sin(a), r = lod ? 0 : .0022 * Math.cos(7 * a + y * 60); return [c * (w * k + r), y - .006 * Math.abs(c), z * .55 + f + s * ((s > 0 ? z * .45 + t * .9 : .024) * (.35 + .65 * k) + r)]; })));
    },
    chops(b, H, lod, t, col) { const up = curve([[.42, .050], [.62, .064], [.9, .086], [1.2, .108], [1.42, .120]]), lo = curve([[.42, .040], [.62, .034], [.9, .018], [1.2, .040], [1.42, .096]]), n = lod ? 5 : 15; b.paint(col); for (const s of [1, -1]) b.loft(Array.from({ length: n }, (_, i) => { const d = lerp(1.40, .46, i / (n - 1)), e = Math.sin(PI * lerp(.06, .94, i / (n - 1))) ** .5, U = up(d)[0], L = lo(d)[0]; return [0, .04, .25, .5, .75, .96, 1].map((u) => chinAt(H, s * d, lerp(U, L, u), u === 0 || u === 1 ? -.003 : t * e * (.6 + 1.1 * Math.sin(PI * u)))); })); },
    /** A thin line along the jaw. */
    strap(b, H, lod, t, col) { const n = lod ? 7 : 31, top = curve([[0, .027], [.5, .029], [.9, .046], [1.2, .082], [1.42, .122]]); b.paint(col).loft(Array.from({ length: n }, (_, i) => { const q = lerp(-1.42, 1.42, i / (n - 1)), v = top(Math.abs(q))[0], h = lerp(.025, .027, ss(.6, 1.3, Math.abs(q))); return [chinAt(H, q, v, -.003), chinAt(H, q, v - .001, t * .7), chinAt(H, q, v - h * .5, t), chinAt(H, q, Math.max(.001, v - h), t * .7), chinAt(H, q, Math.max(.001, v - h), -.004)]; })); },
  };
  const upper = (b, H, col, poly, o) => { const f = frontOf(H.form), y = H.low; b.paint(col); for (const s of [1, -1]) b.at({ sx: s }, () => patch(b, f, poly.map(([u, v]) => [u, v + y]), { off: .0066, th: .012, bevel: .0022, inner: [.6], puff: .003, flat: true, ...o })); };
  const moustaches = {
    handlebar(b, H, lod, col) { const f = frontOf(H.form), y = H.low, p = (x, v, o) => { const q = f(x, v + y); return [x, v + y, q[2] + o]; }; b.paint(col, gl); for (const s of [1, -1]) b.at({ sx: s }, () => b.tube([p(.0010, .0660, .006), p(.013, .0665, .008), p(.026, .0600, .008), p(.038, .0560, .009), p(.048, .0610, .012), p(.052, .0710, .014), p(.047, .0760, .014)], taper([.0062, .0074, .0066, .0048, .0034, .0024, .0010]), lod ? 4 : 8)); },
    walrus(b, H, lod, col) { upper(b, H, col, [[.0004, .0745], [.014, .0770], [.028, .0700], [.0380, .0540], [.0370, .0400], [.0290, .0405], [.0200, .0480], [.0100, .0500], [.0004, .0500]], { off: .0095, th: .016, puff: .0045, c: [.020, .0600 + H.low] }); },
    pencil(b, H, lod, col) { const f = frontOf(H.form), y = H.low; b.paint(col); for (const s of [1, -1]) b.at({ sx: s }, () => b.tube([[.0024, .0640], [.012, .0650], [.022, .0612], [.030, .0560]].map(([x, v]) => { const q = f(x, v + y); return [x, v + y, q[2] + .0006]; }), taper([.0016, .0023, .0021, .0008]), lod ? 3 : 6)); },
  };

  // ───────────────────────── what a face has been through ─────────────────────────
  function marks(b, H, lod, L) {
    const M = L.marks; if (!M) return; const f = frontOf(H.form), at = (x, y, o = .0004) => { const q = f(Math.abs(x), y); return [Math.sign(x || 1) * Math.abs(q[0]), q[1], q[2] + o]; }, skin = H.tone.skin, spot = (x, y, r, th = .0012) => { const p = at(x, y); b.at({ x: p[0], y: p[1], z: p[2], ry: x * 9 }, () => b.ball({ r: 1, sx: r, sy: r, sz: th, seg: 7, rows: 4 })); };
    if (M.patch != null) {
      const d = H.dot, w = H.form(0, .15)[0]; b.paint(M.patch, { gloss: .1 }); patch(b, f, Array.from({ length: lod ? 7 : 16 }, (_, i) => { const a = i / (lod ? 7 : 16) * TAU; return [d.x + Math.cos(a) * .0195, d.y - .001 + Math.sin(a) * .0175 * (Math.sin(a) > 0 ? .8 : 1)]; }), { off: .0065, th: .010, bevel: .0015, flat: true, inner: [.5], puff: .003 });
      if (!lod) { const V = curve([[0, .141], [1.0, .140], [1.30, .148], [1.75, .165], [2.3, .176], [PI, .172], [4.7, .152], [TAU, .141]]); b.tube(Array.from({ length: 41 }, (_, i) => { const a = i / 40 * TAU; return on(H, a, V(a)[0], .0036 + .0060 * bell(a - 1.75, .55)); }), .0021, 5, open); }
    }
    const lobe = H.warp(H.female ? .0765 : .0835, H.female ? .0900 : .0885, H.female ? -.004 : -.006, 0, 1, 0, [0, 0, 0]);
    for (const [key, make] of [['studs', () => b.ball({ r: .0036, seg: 8, rows: 5 })], ['hoops', () => b.tube(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * TAU; return [.001, -.0145 + Math.cos(a) * .0145, Math.sin(a) * .0145]; }), .0017, 5, open)], ['drops', () => { b.ball({ r: .0030, seg: 7, rows: 5 }); b.ball({ r: .0056, y: -.017, sy: 1.5, seg: 9, rows: 6 }); b.tube([[0, 0, 0], [0, -.012, 0]], .0009, 4); }]]) if (M[key] != null && !(lod && key === 'studs')) { b.paint(M[key], { gloss: .5, k: 1.1 }); for (const s of [1, -1]) b.at({ x: s * (lobe[0] + .003), y: lobe[1], z: lobe[2] }, make); }
    if (lod) return;
    if (M.freckles != null) { const r = rng(H.F.lipW * 1e6 | 0); b.paint(M.freckles === true ? mix(skin, PAL.rust, .42) : M.freckles); for (let i = 0; i < 46; i++) { const x = (r() + r() - 1) * .062, y = .086 + (r() - .5) * .030 + .008 * Math.abs(x) * 10; if (Math.abs(x) < .012) continue; spot(x, y, .00085 + r() * .0009, .0006); } }
    if (M.mole) { b.paint(mix(skin, PAL.umber, .72)); spot(M.mole[0], M.mole[1], .0021, .0018); }
    if (M.scar) { b.paint(mix(skin, PAL.cream, H.tone.dark ? .30 : .42)); const P = M.scar, Q = []; for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k < 4; k++) Q.push([lerp(P[i][0], P[i + 1][0], k / 4), lerp(P[i][1], P[i + 1][1], k / 4)]); Q.push(P[P.length - 1]); b.tube(Q.map(([x, y]) => at(x, y, .0002)), taper([.0004, .0014, .0015, .0014, .0004]), 5); }
    if (M.plaster) { const [x, y, a = 0] = M.plaster, c = Math.cos(a), s = Math.sin(a), p = at(x, y, .0022), nose = Math.abs(x) < .01; b.paint(mix(PAL.sand, PAL.cream, .45)); if (nose) { const T = H.warp(0, .118, .1130, .018, 0, 0, [0, 0, 0]); b.at({ x: T[0], y: T[1], z: T[2] - .004, rx: -.55 }, () => { b.loft([-1, -.7, -.35, 0, .35, .7, 1].map((u) => [[-.0065, -.0004], [-.0065, .0012], [.0065, .0012], [.0065, -.0004]].map(([v, o]) => [u * .0195, v, .0042 + o - .019 * u * u])), {}); }); } else patch(b, f, [[-.013, -.0045], [.013, -.0045], [.013, .0045], [-.013, .0045]].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]), { off: .0018, th: .003, bevel: .0008 }); }
    if (M.lids != null) { b.paint(M.lids); const d = H.dot, Y = H.eye; for (const s of [1, -1]) b.at({ sx: s }, () => b.tube([-1.25, -.6, .1, .8, 1.5].map((u) => { const x = d.x + u * Y.w, y = d.y + Y.h * (1.45 - .35 * u * u), q = f(x, y); return [x, y, q[2] + .0004]; }), taper([.0004, .0022, .0028, .0024, .0004]), 5)); }
    if (M.lines) { // brow, corners of the eyes, from the nose to the mouth
      const k = M.lines, tone = mix(skin, PAL.umber, .20 + .16 * k), line = (P, r) => b.tube(P.map(([x, y]) => at(x, y, .0004)), taper([.0002, r, r * 1.15, r, .0002]), 4); b.paint(tone); const m = H.low, d = H.dot;
      for (const [i, y] of [.1775, .1860].entries()) if (k > .35 + i * .3) line([-.034, -.018, 0, .018, .034].map((x) => [x + .002 * i, y + .0018 * Math.cos(x * 130 + i * 2)]), .0010);
      for (const s of [1, -1]) { line([[s * .0225, .0900], [s * .0285, .0820], [s * .0330, .0730 + m * .5], [s * .0350, .0640 + m], [s * .0345, .0560 + m]], .0012 * (.6 + .5 * k)); if (k > .45) for (const [i, a] of [.35, 0, -.4].entries()) line([0, 1, 2, 3, 4].map((q) => [s * (d.x + H.eye.w + .0075 + q * .0026), d.y + a * (.004 + q * .0026)]), .0008); if (k > .7) line([[s * .0300, .0330 + m], [s * .0335, .0290 + m], [s * .0350, .0240 + m], [s * .0345, .0195 + m], [s * .033, .016 + m]], .0009); }
    }
  }

  // ───────────────────────── printed cloth ─────────────────────────
  /** Small flat shapes on the cloth just drawn (its points begin at `first`), evenly spread, sleeves too. */
  function print(b, D, L, B, arm, first, bare) {
    const { cols, r = .011, gap = .052, petals = 0, from = -9, to = 9 } = L.print, P = b.P.a, Nn = b.N.a, n = b.count - first, step = 7919 % n || 1, R = rng(n), at = []; let i = 0;
    for (let q = 0; q < n; q++) {
      i = (i + step) % n; const k = (first + i) * 3, x = P[k], y = P[k + 1], z = P[k + 2]; if (y < from || y > to || y > D.top - .030 || y < D.hem + .02) continue; const a = B.share(x, y, z); if (a > .4) { const t = arm.t(Math.abs(x), y, z); if (t > Math.min(bare, D.cuff) - r * 1.4) continue; }
      if (at.some((p) => (p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2 < gap * gap)) continue; const j = (first + i) * 4; at.push([x, y, z, Nn[j] / 127, Nn[j + 1] / 127, Nn[j + 2] / 127, a]);
    }
    const old = b.skin; at.forEach(([x, y, z, nx, ny, nz, a], q) => {
      const N0 = unit([nx, ny, nz]), u = unit(cross([0, 1, 0], N0)), v = cross(N0, u), turn = R() * TAU, W = D.W.cloth(a, x, y, z), m = petals ? petals * 4 : 10; b.skin = () => W; b.paint(cols[q % cols.length]); const c = [x + N0[0] * .0034, y + N0[1] * .0034, z + N0[2] * .0034], by = []; for (let e = first * 3; e < first * 3 + n * 3; e += 3) if ((P[e] - x) ** 2 + (P[e + 1] - y) ** 2 + (P[e + 2] - z) ** 2 < 9 * r * r + .0016) { const f = e / 3 * 4; if (Nn[f] * nx + Nn[f + 1] * ny + Nn[f + 2] * nz > 60) by.push(e); }
      const lay = (p) => { let m = 9, o = 0; for (const e of by) { const l = (P[e] - p[0]) ** 2 + (P[e + 1] - p[1]) ** 2 + (P[e + 2] - p[2]) ** 2; if (l < m) { m = l; o = e; } } const f = o / 3 * 4, w = [Nn[f] / 127, Nn[f + 1] / 127, Nn[f + 2] / 127], k = w[0] * N0[0] + w[1] * N0[1] + w[2] * N0[2]; return add(p, N0, .0036 - ((p[0] - P[o]) * w[0] + (p[1] - P[o + 1]) * w[1] + (p[2] - P[o + 2]) * w[2]) / Math.max(.5, k)); }, mid = b.vert(...c, ...N0), E = [];
      for (let k = 0; k < m; k++) { const g = turn + k / m * TAU, l = r * (petals ? .62 + .38 * Math.cos(petals * g) : 1); E.push(b.vert(...lay(add(add(c, u, Math.cos(g) * l), v, Math.sin(g) * l)), ...N0)); } for (let k = 0; k < m; k++) b.tri(mid, E[k], E[(k + 1) % m]);
      if (petals) { b.paint(cols[(q + 1) % cols.length]); const c2 = add(c, N0, .0008), m2 = b.vert(...c2, ...N0), F = []; for (let k = 0; k < 6; k++) { const g = k / 6 * TAU; F.push(b.vert(...add(add(c2, u, Math.cos(g) * r * .26), v, Math.sin(g) * r * .26), ...N0)); } for (let k = 0; k < 6; k++) b.tri(m2, F[k], F[(k + 1) % 6]); }
    }); b.skin = old;
  }

  // ───────────────────────── on the body ─────────────────────────
  /** Something hard on the back: every point of it moves with the back at height v, so it never bends. */
  const stiff = (b, D, v, make) => { const old = b.skin, W = D.W.cloth(0, 0, v, 0); b.skin = () => W; make(); b.skin = old; };
  function extras(b, D, L, lod, front) {
    const hi = !lod, q = D.shoulder[0] / .194, T = D.top, y = D.hipY, h = (v) => T - (1.52 - v) * (q < .9 ? .93 : 1), back = backOf(D.coat), step = lod ? 9 : .040, { rx, rz, cz } = D.collar;
    if (L.buckle != null) { const v = L.waist ?? y + .055; b.paint(L.buckle, { gloss: .18 }); girth(b, D, v, v + .034, .0125, lod); if (hi) { b.paint(PAL.ochre, { gloss: .5 }); patch(b, front, [[-.022, v + .001], [.022, v + .001], [.022, v + .033], [-.022, v + .033]], { off: .0185, th: .008, bevel: .003, inner: [.6] }); } }
    if (L.bib != null) { // dungarees: the bib, its pocket, two straps that cross behind
      const v0 = (L.waist ?? y + .10) - .004, v1 = h(1.330), w0 = .118 * q, w1 = .078 * q, dark = mix(L.bib, PAL.ink, .22); b.paint(L.bib); patch(b, front, densify([[-w0, v0], [w0, v0], [w1, v1], [-w1, v1]], step), { off: hi ? .0085 : .021, th: hi ? .012 : .026, bevel: .002, inner: hi ? [.85, .65, .45, .22] : [.5] });
      for (const s of [1, -1]) strap(b, D.coat, [[s * w1 * .84, v1 - .012, true], [s * .080 * q, h(1.430), true], [s * .092 * q, h(1.490), true], [s * .086 * q, h(1.480), false], [s * .040 * q, h(1.330), false], [s * .040 * q, h(1.180), false], [s * .052 * q, v0, false]], .0145, .0100, lod); if (lod) return;
      b.paint(dark); patch(b, front, densify([[-.044 * q, v1 - .100], [.044 * q, v1 - .100], [.044 * q, v1 - .034], [-.044 * q, v1 - .034]], .03), { off: .0118, th: .008, bevel: .0016 }); b.paint(PAL.ochre, { gloss: .5 }); for (const s of [1, -1]) { const p = front(s * w1 * .84, v1 - .010); b.ball({ r: .0085, x: p[0], y: p[1], z: p[2] + .013, sz: .5, seg: 8, rows: 5 }); }
    }
    if (L.pearls != null || L.chain != null) { const col = L.pearls ?? L.chain, n = lod ? 12 : 34, dip = L.pearls != null ? .060 : .085, P = Array.from({ length: n + 1 }, (_, i) => { const u = (i / n * 2 - 1) * (L.pearls != null ? .90 : 1), f = Math.cos(u * HALF) ** .8, v = T - .010 - dip * f, w = lerp(rx * .98, .058 * q, f) * Math.sin(u * HALF) * 1.02, p = front(clampU(w), Math.min(v, T - .016)); return add(p, [0, 0, 1], .0105 * (.6 + .4 * f)); }); b.paint(col, { gloss: .45, k: 1.05 }); if (L.pearls != null && hi) for (const p of P) b.ball({ r: .0068, x: p[0], y: p[1], z: p[2], seg: 7, rows: 5 }); else b.tube(P, L.chain != null ? .0036 : .006, lod ? 3 : 5); }
    if (L.kerchief != null) { const col = L.kerchief, n = lod ? 9 : 24, k = rx / .0745; b.paint(col); neckRings(b, [[-.026, .080], [-.012, .0855], [.006, .0840], [.016, .0760], [.010, .0660]].map(([v, r]) => [T + v, r * k]), cz, .30, n, open); patch(b, front, densify([[-.062 * q, T - .040], [.062 * q, T - .040], [.012, T - .150], [-.012, T - .150]], step), { off: .0135, th: .015, bevel: .002, inner: hi ? [.6, .3] : [], puff: .004 }); b.paint(mix(col, PAL.ink, .2)); if (hi) { const p = front(0, T - .046); b.ball({ r: .014, x: 0, y: p[1], z: p[2] + .020, sz: .7, seg: 10, rows: 7 }); } }
    if (L.bumbag != null) { const v = y + .058; b.paint(mix(L.bumbag, PAL.ink, .35)); girth(b, D, v, v + .026, .0115, lod); b.paint(L.bumbag); patch(b, front, densify([[-.092 * q, v - .026], [.076 * q, v - .034], [.092 * q, v + .044], [-.100 * q, v + .052]], step), { off: .052, th: .054, bevel: .012, inner: hi ? [.6] : [], puff: .008 }); if (hi) { b.paint(PAL.steel, { gloss: .4 }); patch(b, front, [[-.080 * q, v + .026], [.072 * q, v + .020], [.072 * q, v + .026], [-.080 * q, v + .032]], { off: .062, th: .006, bevel: .001 }); } }
    if (L.mat != null) { const v = h(1.235), z = D.coat(-HALF, v)[2] - .066, n = lod ? 9 : 22; b.paint(L.mat); stiff(b, D, v, () => b.at({ y: v, z, rz: HALF - .30 }, () => { b.lathe([[.012, -.270], [.050, -.270], [.050, .270], [.012, .270]], n); if (hi) { b.paint(mix(L.mat, PAL.ink, .30)); for (const e of [-1, 1]) b.lathe([[.0505, e * .16 - .012], [.0540, e * .16 - .010], [.0540, e * .16 + .010], [.0505, e * .16 + .012]], n, open); } })); b.paint(mix(L.mat, PAL.ink, .45)); strap(b, D.coat, [[-.150, 1.170, false], [-.100, 1.300, false], [-.030, 1.420, false], [.060, 1.480, false], [.108, 1.500, true], [.090, 1.440, true], [.010, 1.310, true], [-.080, 1.190, true], [-.150, 1.130, true], [-.150, 1.130, false]].map(([x, u, f]) => [x * q, h(u), f]), .015 * q, .0105, lod); }
    if (L.board != null) { const [deck, wheel] = L.board, v = h(1.17), z = D.coat(-HALF, h(1.24))[2] - .048 - (L.pack != null ? .13 : 0); stiff(b, D, v, () => b.at({ y: v, z, rz: .16, rx: .02 }, () => { const n = lod ? 8 : 20; b.paint(deck, { gloss: .1 }); b.loft([-.35, -.335, -.30, -.24, 0, .24, .30, .335, .35].map((u) => { const e = Math.sqrt(Math.max(.02, 1 - Math.max(0, (Math.abs(u) - .25) / .102) ** 2)); return [[-.098 * e, u, -.004], [-.098 * e, u, .005], [.098 * e, u, .005], [.098 * e, u, -.004]].map(([x, yy, zz]) => [x, yy, zz + .9 * Math.max(0, Math.abs(u) - .24) ** 1.2 * 1.0]); })); for (const e of [-1, 1]) { b.paint(PAL.steel, { gloss: .4 }); b.box({ w: .110, h: .020, d: .030, y: e * .205 - .010, z: -.020, ch: .003 }); b.paint(wheel); for (const s of [1, -1]) b.at({ x: s * .066, y: e * .205, z: -.032, rz: HALF }, () => b.lathe([[.006, -.016], [.026, -.014], [.026, .014], [.006, .016]], n)); } })); if (L.pack == null) { b.paint(PAL.ink); for (const s of [1, -1]) strap(b, D.coat, [[.080, 1.350, false], [.104, 1.470, false], [.116, 1.500, true], [.120, 1.450, true], [.128, 1.330, true], [.152, 1.200, true], [.150, 1.130, false], [.110, 1.080, false]].map(([x, u, f]) => [s * x * q, h(u), f]), .015 * q, .0105, lod); } }
    if (L.tube != null) { const v = h(1.25), z = D.coat(-HALF, v)[2] - .058, n = lod ? 9 : 22; b.paint(L.tube, { gloss: .1 }); stiff(b, D, v, () => b.at({ x: -.02, y: v, z, rz: .55 }, () => { b.lathe([[.036, -.36], [.040, -.355], [.040, .355], [.036, .36]], n); b.paint(mix(L.tube, PAL.ink, .5)); for (const e of [-1, 1]) b.lathe([[.012, e * .335 - .030], [.0435, e * .335 - .028], [.0435, e * .335 + .028], [.012, e * .335 + .030]], n); })); b.paint(PAL.ink); strap(b, D.coat, [[.100, 1.120, false], [.050, 1.250, false], [-.040, 1.390, false], [-.100, 1.475, false], [-.116, 1.500, true], [-.100, 1.440, true], [-.030, 1.300, true], [.070, 1.170, true], [.150, 1.080, true], [.130, 1.080, false]].map(([x, u, f]) => [x * q, h(u), f]), .013 * q, .0110, lod); }
  }
  const clampU = (x) => Math.max(-.12, Math.min(.12, x));
  return { hats, hair, beards, moustaches, marks, print, extras };
}
