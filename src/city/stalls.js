// STALLS AND CORNERS. What people have set up for the day: flowers, second-hand books, paintings, a piano, a game of chess, machines that hum against a wall.
// Placed last, wherever nothing stands yet and nobody walks (the questions come from streetlife.js). Models are drawn in their own frame: y = 0 is the ground, +z faces the people walking past.
import { Builder, FONT, mix, ring, rng } from '../kit.js';
import { PAL } from '../style.js';
import { Q } from '../quality.js';
import { BUILDINGS, groundY } from '../layout.js';
import { ROOM } from './streetlife.js';
import { doors } from './trash.js';

const PI = Math.PI, H = PI / 2, TAU = PI * 2, SEG = Q.low ? 8 : 12;
const PINK = mix(PAL.red, PAL.cream, .48), VIOLET = mix(mix(PAL.denim, PAL.oxblood, .35), PAL.red, .12), SKY = mix(PAL.denim, PAL.white, .18), LEAF = mix(PAL.bottle, PAL.copper, .45), ORANGE = mix(PAL.red, PAL.cab, .42), PALE = mix(PAL.sand, PAL.cream, .4);
const GAY = [PAL.red, PAL.cab, SKY, PINK, PAL.copper, VIOLET, ORANGE, PAL.cream], css = (h) => '#' + h.toString(16).padStart(6, '0');

// ───────────────────────── shapes used more than once ─────────────────────────
/** A turned shape that stands at x, y, z. */
const pot = (b, P, seg, { x = 0, y = 0, z = 0 } = {}) => b.lathe(y ? P.map(([r, h]) => [r, h + y]) : P, seg, { x, z });
const leg = (b, x, z, h, r = .025, y = 0) => b.cyl({ r, h, x, y, z, seg: 6 });
const disc = (b, x, y, z, r, n = SEG) => b.face(Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r, z]), [0, 0, 1]);
const drum = (b, x, y, z, r, h, seg = SEG) => b.cyl({ r, h, x, y, z, seg, ch: Math.min(.015, h * .2) });
const wheel = (b, x, z, r, w = .05) => { b.paint(PAL.ink); b.at({ x, y: r, z, rz: H }, () => b.cyl({ r, h: w, y: -w / 2, seg: 12, ch: .012 })); b.paint(PAL.steel, { gloss: .3 }); b.at({ x, y: r, z, rz: H }, () => b.cyl({ r: r * .45, h: w + .012, y: -w / 2 - .006, seg: 8 })); };
const rim = (b, x, y, z, r, w = .028) => { b.paint(PAL.ink); b.tube(Array.from({ length: 15 }, (_, i) => [x, y + Math.cos(i / 14 * TAU) * r, z + Math.sin(i / 14 * TAU) * r]), w, 5, { capStart: false, capEnd: false }); b.paint(PAL.steel, { gloss: .3 }); for (let i = 0; i < 4; i++) { const a = i / 4 * PI + .2; b.tube([[x, y - Math.cos(a) * r, z - Math.sin(a) * r], [x, y + Math.cos(a) * r, z + Math.sin(a) * r]], .007, 3, { capStart: false, capEnd: false }); } };
const stool = (b, x, z, hex, h = .46) => { b.paint(PAL.umber); for (const [u, v] of [[-.12, -.12], [.12, -.12], [-.12, .12], [.12, .12]]) b.tube([[x + u * 1.35, 0, z + v * 1.35], [x + u * .7, h, z + v * .7]], .018, 5); b.paint(hex); drum(b, x, h - .01, z, .19, .055); };

// ───────────────────────── the models ─────────────────────────
const M = {
  /** Three steps of buckets under a striped top. */
  flowers(b, q) {
    b.paint(PAL.umber, { k: .9 }); for (const [y, z, d] of [[0, .28, .34], [.24, -.02, .30], [.48, -.32, .30]]) b.box({ w: 2.3, h: .12 + y, d, z, ch: .015 });
    [[.12, .28], [.36, -.02], [.60, -.32]].forEach(([y, z], r) => { for (let i = 0; i < 6; i++) {
      const x = -.95 + i * .38, hex = GAY[(i * 3 + r * 5) % 8], tall = .30 + q() * .08; b.paint((i + r) % 2 ? PAL.steel : mix(PAL.bottle, PAL.copper, .3), { gloss: .15 }); pot(b, [[.095, 0], [.125, .22], [.135, .22], [.135, .235], [.11, .235]], SEG, { x, y, z });
      b.paint(LEAF); b.loft([[.10, .20], [.17, tall], [.12, tall + .05]].map(([w, h]) => ring({ x, y: y + h, z, rx: w, n: 7 })), { flat: true });
      b.paint(hex); const n = Q.low ? 5 : 8; for (let k = 0; k < n; k++) { const a = k * 2.4 + i, s = k ? .055 + .035 * (k / n) + .03 : 0; b.ball({ r: .052 + q() * .014, x: x + Math.cos(a) * s, y: y + tall + .075 + (k ? 0 : .035) + q() * .02, z: z + Math.sin(a) * s, seg: 6, rows: 4 }); }
    } });
    b.paint(PAL.steel, { gloss: .25 }); for (const s of [-1, 1]) { leg(b, s * 1.17, -.46, 2.42); leg(b, s * 1.17, .46, 2.16); }
    ROOM.awning(b, -1.24, 1.24, 9, 2.5, -.5, 2.2, .62, .2, PAL.bottle, PAL.cream); b.paint(PAL.ink); b.box({ w: .42, h: .3, d: .03, x: .9, y: .16, z: .48, ch: .01 });
  },
  /** Second-hand books, spines up, two boxes deep, and a chair for whoever sells them. */
  books(b, q) {
    b.paint(PAL.umber); for (const x of [-.98, .98]) for (const z of [-.3, .3]) b.box({ w: .06, h: .7, d: .06, x, z, ch: .01 }); b.paint(PALE); b.box({ w: 2.2, h: .05, d: .84, y: .7, ch: .012 }); b.paint(PAL.navy); for (const [w, z] of [[2.22, .43]]) b.box({ w, h: .34, d: .015, y: .4, z });
    for (let i = 0; i < 4; i++) for (const z of [.2, -.2]) { const x0 = -.81 + i * .54; b.paint(mix(PAL.camel, PAL.umber, .25)); for (const s of [-1, 1]) { b.box({ w: .02, h: .18, d: .36, x: x0 + s * .245, y: .75, z }); b.box({ w: .5, h: .18, d: .02, x: x0, y: .75, z: z + s * .175 }); }
      let x = x0 - .225; while (x < x0 + .19) { const w = .028 + q() * .03; b.paint(GAY[Math.floor(q() * 8)], { k: .72 + q() * .3 }); b.box({ w: w - .004, h: .23 + q() * .07, d: .3, x: x + w / 2, y: .76, z, ch: .004 }); x += w; } }
    [[-.92, .5], [.98, .3]].forEach(([x, k], j) => { for (let i = 0; i < 6; i++) { b.paint(GAY[(i * 3 + j) % 8], { k: .8 }); b.box({ w: .24 - (i % 3) * .02, h: .045, d: .18, x: x + (i % 2) * .02, y: i * .046, z: .62 * k + .28, ch: .006 }); } });
    b.at({ x: .1, z: -.78 }, () => stool(b, 0, 0, PAL.red));
  },
  /** Little presents: snow globes, small towers, caps on pegs. */
  presents(b, q) {
    for (const s of [-1, 1]) for (const z of [-.24, .24]) wheel(b, s * .95, z, .16); b.paint(PAL.red); b.box({ w: 1.96, h: .62, d: .76, y: .18, ch: .03 }); b.paint(PAL.cream); b.box({ w: 2.02, h: .05, d: .82, y: .8, ch: .012 }); for (let i = 0; i < 5; i++) { b.paint(PAL.cream); b.rect(-.92 + i * .4, .24, -.74 + i * .4, .76, .383); }
    b.paint(PAL.umber); b.box({ w: 1.96, h: 1.1, d: .05, y: .85, z: -.36, ch: .012 }); b.box({ w: 1.96, h: .03, d: .24, y: 1.1, z: -.24 });
    for (let i = 0; i < 7; i++) { const x = -.84 + i * .28; b.paint(GAY[i % 8]); drum(b, x, .85, .24, .062, .04, 8); b.paint(PAL.glassTeal, { gloss: .5 }); b.ball({ r: .062, x, y: .945, z: .24, seg: 8, rows: 6 }); b.paint(PAL.white); drum(b, x, .905, .24, .035, .02, 6); }
    for (let i = 0; i < 9; i++) { const x = -.86 + i * .215, h = .17 + (i % 3) * .06; b.paint(i % 2 ? PAL.ochre : PAL.copper, { gloss: .3 }); b.loft([[.045, 0], [.036, h * .6], [.022, h * .62], [.018, h * .88], [.004, h]].map(([r, y]) => ring({ x, y: .85 + y, z: 0, rx: r, n: 4 })), { flat: true }); b.paint(GAY[(i * 5 + 1) % 8]); b.box({ w: .14, h: .16, d: .07, x, y: 1.13, z: -.22, ch: .02 }); }
    for (let i = 0; i < 6; i++) { const x = -.8 + i * .32; b.paint(GAY[(i * 3 + 2) % 8]); b.at({ x, y: 1.52, z: -.26, rx: .5 }, () => { pot(b, [[.115, 0], [.108, .06], [.07, .11], [.01, .125]], 9); b.box({ w: .16, h: .016, d: .12, z: .14, ch: .006 }); }); }
    b.paint(PAL.steel, { gloss: .25 }); for (const s of [-1, 1]) leg(b, s * .95, -.36, 2.3); ROOM.awning(b, -1.08, 1.08, 9, 2.42, -.42, 2.16, .5, .18, PAL.navy, PAL.cream);
  },
  /** A painter's corner: three easels and a box to sit on. */
  easels(b, q, s) {
    [[-.92, .10, .22], [0, -.12, 0], [.92, .10, -.22]].forEach(([x, z, ry], i) => b.at({ x, z, ry }, () => {
      b.paint(PALE, { k: .9 }); for (const u of [-1, 1]) b.tube([[u * .32, 0, .2], [u * .06, 1.72, -.06]], .02, 5); b.tube([[0, 0, -.42], [0, 1.5, -.04]], .02, 5); b.box({ w: .66, h: .035, d: .07, y: .72, z: .13, ch: .008 });
      b.at({ y: .76, z: .10, rx: -.15 }, () => { b.paint(PAL.umber); b.box({ w: .62, h: .8, d: .035, ch: .01 }); b.paint(PAL.cream); b.rect(-.27, .04, .27, .76, .019); s.picture(b, (s.n + i) % 6, .54, .72, .40, .022); });
    }));
    stool(b, .46, .5, PAL.ochre, .4); b.paint(PAL.umber); b.box({ w: .4, h: .12, d: .26, x: -.46, z: .52, ch: .012 }); for (let i = 0; i < 5; i++) { b.paint(GAY[i]); b.box({ w: .05, h: .02, d: .18, x: -.6 + i * .07, y: .12, z: .52 }); }
  },
  /** Chess on a stone table; the game is half way. */
  chess(b, q) {
    b.paint(PAL.concrete); pot(b, [[.3, 0], [.28, .06], [.09, .12], [.09, .66], [.2, .71]], SEG); b.paint(PAL.granite, { gloss: .1 }); b.box({ w: .82, h: .06, d: .82, y: .71, ch: .02 });
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { b.paint((i + j) % 2 ? PAL.umber : PAL.cream); const x = (i - 4) * .08, z = (j - 4) * .08; b.quad([x, .774, z], [x, .774, z + .08], [x + .08, .774, z + .08], [x + .08, .774, z], [0, 1, 0]); }
    const men = new Set(); for (let n = 0; n < (Q.low ? 13 : 19); n++) { const i = Math.floor(q() * 8), j = Math.floor(q() * 8), k = i * 8 + j; if (men.has(k)) continue; men.add(k); const h = [.055, .055, .08, .1][Math.floor(q() * 4)]; b.paint(j < 4 ? PAL.ink : PAL.white, { gloss: .12 }); pot(b, [[.026, 0], [.024, .012], [.011, .02], [.012, h * .7], [.019, h * .78], [.012, h], [.002, h + .008]], 7, { x: (i - 3.5) * .08, y: .774, z: (j - 3.5) * .08 }); }
    for (const s of [-1, 1]) { b.paint(PAL.concrete); pot(b, [[.2, 0], [.18, .05], [.1, .1], [.1, .38], [.19, .43], [.19, .47], [.17, .48]], SEG, { x: s * .82 }); }
    b.paint(PAL.umber); b.box({ w: .2, h: .06, d: .09, y: .77, z: .36, ch: .01 }); b.paint(PAL.cream); for (const s of [-1, 1]) b.at({ x: s * .05, y: .80, z: .407 }, () => disc(b, 0, 0, 0, .025, 8));
  },
  /** A painted piano that anybody may play. */
  piano(b, q) {
    b.paint(SKY); b.box({ w: 1.5, h: 1.22, d: .34, y: .06, z: -.2, ch: .03 }); b.box({ w: 1.5, h: .16, d: .36, y: .6, z: .12, ch: .025 }); for (const s of [-1, 1]) { b.box({ w: .1, h: .62, d: .12, x: s * .69, z: .22, ch: .025 }); b.box({ w: .1, h: .24, d: .34, x: s * .7, y: .6, z: .12, ch: .025 }); }
    b.paint(PAL.cab); b.box({ w: 1.58, h: .06, d: .42, y: 1.27, z: -.18, ch: .02 }); b.box({ w: 1.5, h: .08, d: .36, z: -.2, ch: .015 });
    b.paint(PAL.white); b.box({ w: 1.28, h: .025, d: .16, y: .765, z: .19, ch: .004 }); b.paint(PAL.ink); for (let i = 0; i < 26; i++) { b.paint(PAL.ink); if (i % 7 !== 2 && i % 7 !== 6) b.box({ w: .024, h: .022, d: .095, x: -.6 + i * .0485, y: .785, z: .155 }); } b.box({ w: .7, h: .02, d: .05, y: .93, z: -.0, ch: .005 }); b.paint(PAL.cream); b.at({ x: 0, y: .95, z: -.015, rx: -.18 }, () => b.box({ w: .4, h: .26, d: .008 }));
    const n = 9; for (let i = 0; i < n; i++) { b.paint(GAY[(i * 3) % 8]); const x = -.6 + i * .15, y = 1.02 + (i % 3) * .075; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + i; disc(b, x + Math.cos(a) * .034, y + Math.sin(a) * .034, -.026, .026, 6); } b.paint(PAL.cab); disc(b, x, y, -.0245, .018, 6); }
    b.paint(PINK); b.box({ w: .9, h: .4, d: .006, y: .14, z: .0 - .028 }); for (const x of [-.09, .09]) { b.paint(PAL.ochre, { gloss: .4 }); b.box({ w: .05, h: .03, d: .13, x, y: .06, z: .02, ch: .008 }); }
    b.paint(PAL.umber); for (const x of [-.32, .32]) for (const z of [.62, .86]) b.box({ w: .05, h: .44, d: .05, x, z, ch: .01 }); b.paint(PAL.red); b.box({ w: .76, h: .08, d: .34, y: .43, z: .74, ch: .03 });
  },
  /** Cold drinks behind glass, lit from inside. */
  drinks(b, q, s) {
    const hex = s.n % 2 ? PAL.red : PAL.denim; b.paint(hex, { gloss: .12 }); b.box({ w: 1.0, h: 1.86, d: .72, y: .06, ch: .035 }); b.paint(PAL.ink); b.box({ w: .94, h: .08, d: .64 });
    b.paint(PAL.lamp, { glow: .42, k: .9 }); b.rect(-.43, .62, .20, 1.60, .364); for (let r = 0; r < 5; r++) { const y = .66 + r * .185; b.paint(PAL.steel, { k: .7 }); b.box({ w: .62, h: .014, d: .02, x: -.115, y: y - .012, z: .37 }); for (let i = 0; i < 7; i++) { b.paint(GAY[(r * 3 + Math.floor(i / 2)) % 8], { glow: .25 }); b.rect(-.41 + i * .087, y, -.345 + i * .087, y + .125, .368); b.paint(PAL.white, { glow: .2 }); b.rect(-.41 + i * .087, y + .045, -.345 + i * .087, y + .08, .370); } }
    b.paint(PAL.ink); b.rect(.26, .62, .45, 1.60, .364); b.paint(PAL.cab, { glow: .9 }); b.rect(.29, 1.42, .42, 1.5, .367); b.paint(PAL.steel, { gloss: .3 }); for (let i = 0; i < 9; i++) b.rect(.29 + (i % 3) * .046, 1.22 - Math.floor(i / 3) * .055, .325 + (i % 3) * .046, 1.26 - Math.floor(i / 3) * .055, .367); b.rect(.33, .92, .38, 1.02, .367); b.paint(PAL.ink); b.box({ w: .62, h: .2, d: .02, x: -.115, y: .26, z: .36, ch: .008 }); b.paint(PAL.steel); b.box({ w: .56, h: .015, d: .03, x: -.115, y: .44, z: .37 });
    s.word(b, 'drinks', { y: 1.75, z: .366 }, .84, .2);
  },
  /** A glass box of soft toys and a claw that never quite holds. */
  claw(b, q, s) {
    b.paint(PINK, { gloss: .1 }); b.box({ w: .96, h: .86, d: .86, ch: .03 }); b.box({ w: .96, h: .26, d: .86, y: 1.76, ch: .03 }); b.paint(VIOLET); for (const x of [-.45, .45]) for (const z of [-.4, .4]) b.box({ w: .055, h: .94, d: .055, x, y: .84, z, ch: .012 }); b.paint(PAL.cream, { glow: .5, k: .8 }); b.rect(-.43, .86, .43, 1.76, -.39);
    for (let i = 0; i < 15; i++) { const x = -.33 + (i % 5) * .165, z = -.28 + Math.floor(i / 5) * .25, y = .90 + q() * .05, c = GAY[(i * 3 + 1) % 8]; b.paint(c, { glow: .12 }); b.ball({ r: .085, x, y, z, seg: 7, rows: 5 }); b.ball({ r: .058, x, y: y + .11, z: z + .02, seg: 7, rows: 5 }); for (const u of [-1, 1]) b.ball({ r: .024, x: x + u * .045, y: y + .16, z: z + .02, seg: 5, rows: 3 }); }
    b.paint(PAL.steel, { gloss: .4 }); b.box({ w: .84, h: .025, d: .04, y: 1.7, z: 0 }); b.tube([[.1, 1.7, 0], [.1, 1.42, 0]], .008, 4); drum(b, .1, 1.38, 0, .045, .05, 8); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; b.tube([[.1 + Math.cos(a) * .03, 1.38, Math.sin(a) * .03], [.1 + Math.cos(a) * .1, 1.3, Math.sin(a) * .1], [.1 + Math.cos(a) * .045, 1.21, Math.sin(a) * .045]], .009, 4); }
    b.paint(VIOLET); b.box({ w: .7, h: .06, d: .18, y: .76, z: .48, ch: .02 }); b.paint(PAL.ink); b.tube([[-.18, .82, .48], [-.18, .93, .48]], .012, 5); b.paint(PAL.red); b.ball({ r: .034, x: -.18, y: .945, z: .48, seg: 8, rows: 6 }); b.paint(PAL.cab, { glow: .5 }); drum(b, .12, .815, .48, .038, .022, 10); b.paint(PAL.ink); b.rect(-.38, .12, .0, .42, .434); b.paint(PAL.lamp, { glow: 1.1 }); for (let i = 0; i < 8; i++) b.ball({ r: .022, x: -.39 + i * .1115, y: 2.0, z: .43, seg: 6, rows: 4 });
    s.word(b, 'claw', { y: 1.885, z: .436 }, .82, .17);
  },
  /** Four photographs while you wait, behind half a curtain. */
  photos(b, q, s) {
    b.paint(PAL.oxblood); b.box({ w: 1.6, h: 2.0, d: .06, z: -.4, ch: .015 }); b.box({ w: .62, h: 2.0, d: .84, x: -.5, ch: .03 }); b.box({ w: .06, h: 2.0, d: .84, x: .8, ch: .015 }); b.paint(PAL.cream); b.box({ w: 1.7, h: .3, d: .94, y: 2.0, ch: .04 }); b.paint(PAL.ink); b.box({ w: .98, h: .05, d: .82, x: .3 });
    b.paint(PAL.lamp, { glow: .55, k: .8 }); b.rect(-.18, .05, .77, 2.0, -.365); b.at({ x: .3, z: -.05 }, () => { b.paint(PAL.steel, { gloss: .3 }); drum(b, 0, .05, 0, .04, .42, 8); b.paint(PAL.ink); drum(b, 0, .46, 0, .17, .05); });
    b.paint(PAL.navy); { const n = 13, P = (i, y) => [-.17 + i / n * .72, y, .36 + (i % 2) * .05]; for (let i = 0; i < n; i++) { b.paint(PAL.navy, { k: i % 2 ? 1.15 : .85 }); b.quad(P(i, .62), P(i + 1, .62), P(i + 1, 1.94), P(i, 1.94), [0, 0, 1]); b.quad(P(i, .62), P(i, 1.94), P(i + 1, 1.94), P(i + 1, .62), [0, 0, -1]); } } b.paint(PAL.steel, { gloss: .4 }); b.tube([[-.2, 1.95, .385], [.8, 1.95, .385]], .012, 5);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const x = -.64 + k * .28, y = .78 + i * .24; b.paint(PAL.white); b.rect(x - .09, y, x + .09, y + .22, .424); b.paint([SKY, PAL.cab, PINK, PAL.copper][(i + k) % 4]); b.rect(x - .075, y + .015, x + .075, y + .205, .426); b.paint([PAL.skinA, PAL.skinB, PAL.umber][(i + k * 2) % 3]); disc(b, x, y + .115, .428, .042, 9); b.paint(PAL.hairA); disc(b, x, y + .142, .4275, .044, 9); b.paint([PAL.red, PAL.navy][k]); b.rect(x - .06, y + .015, x + .06, y + .065, .4275); }
    s.word(b, 'photos', { y: 2.15, z: .474 }, 1.5, .24); b.paint(PAL.lamp, { glow: 1.2 }); for (let i = 0; i < 9; i++) b.ball({ r: .026, x: -.76 + i * .19, y: 2.325, z: .42, seg: 6, rows: 4 });
  },
  /** Sweets for a coin, five globes on one stand. */
  sweets(b, q) {
    b.paint(PAL.ink); b.box({ w: 1.16, h: .05, d: .34, ch: .015 }); for (const x of [-.45, .45]) leg(b, x, 0, .56, .03, .04); b.paint(PAL.red, { gloss: .15 }); b.box({ w: 1.2, h: .05, d: .3, y: .58, ch: .015 });
    for (let i = 0; i < 4; i++) { const x = -.45 + i * .3, c = [PAL.red, PAL.cab, PAL.copper, PINK][i]; b.paint(PAL.red, { gloss: .15 }); pot(b, [[.1, 0], [.12, .02], [.115, .24], [.09, .27]], 10, { x, y: .63 }); b.paint(PAL.steel, { gloss: .45 }); b.at({ x, y: .77, z: .115 }, () => { disc(b, 0, 0, .004, .045, 10); b.box({ w: .06, h: .016, d: .02, z: .015, y: -.008 }); b.box({ w: .07, h: .05, d: .02, y: -.12, z: .004, ch: .006 }); });
      const y = 1.02; for (let k = 0; k < (Q.low ? 14 : 26); k++) { const a = k * 2.4, t = k / 26, r = .115 * Math.sqrt(1 - (t * 1.5 - .75) ** 2); b.paint(i % 2 ? GAY[(k * 3 + i) % 8] : mix(c, PAL.cream, (k % 3) * .2), { gloss: .1 }); b.ball({ r: .026, x: x + Math.cos(a) * r, y: y - .06 + t * .13, z: Math.sin(a) * r, seg: 5, rows: 4 }); } b.paint(PAL.steel, { gloss: .3 }); b.tube(Array.from({ length: 13 }, (_, k) => [x + Math.cos(k / 12 * TAU) * .143, y, Math.sin(k / 12 * TAU) * .143]), .005, 3, { capStart: false, capEnd: false }); b.tube(Array.from({ length: 9 }, (_, k) => [x + Math.cos(k / 8 * PI) * .143, y + Math.sin(k / 8 * PI) * .143, 0]), .005, 3); b.paint(PAL.red, { gloss: .15 }); pot(b, [[.09, .13], [.085, .16], [.03, .19], [.02, .215], [.002, .22]], 10, { x, y }); }
  },
  /** Scooters for hire, side by side. */
  scooters(b, q) {
    for (let i = 0; i < 4; i++) b.at({ x: -.78 + i * .5, ry: .22, rz: .05 }, () => { const c = mix(PAL.copper, PAL.cab, .25);
      for (const z of [-.44, .42]) { b.paint(PAL.ink); b.at({ y: .1, z, rz: H }, () => b.cyl({ r: .1, h: .045, y: -.022, seg: 12, ch: .012 })); b.paint(PAL.steel, { gloss: .3 }); b.at({ y: .1, z, rz: H }, () => b.cyl({ r: .045, h: .055, y: -.027, seg: 8 })); }
      b.paint(PAL.ink); b.box({ w: .15, h: .055, d: .7, y: .12, z: -.04, ch: .018 }); b.paint(c, { gloss: .1 }); b.tube([[0, .15, .3], [0, .24, .40], [0, .62, .34], [0, 1.1, .26]], .028, 7); b.box({ w: .07, h: .05, d: .2, y: .2, z: -.42, ch: .015 }); b.paint(PAL.ink); b.tube([[-.22, 1.1, .22], [0, 1.12, .26], [.22, 1.1, .22]], .018, 6); b.paint(PAL.lamp, { glow: .8 }); b.ball({ r: .03, y: .99, z: .31, seg: 7, rows: 5 }); });
  },
  /** A carriage with pedals and a red hood. */
  pedicab(b, q) {
    const c = PAL.red; for (const s of [-1, 1]) rim(b, s * .52, .34, -.42, .32); rim(b, 0, .33, 1.08, .31);
    b.paint(c, { gloss: .14 }); b.tube([[0, .33, 1.08], [0, .92, .82], [0, .98, .80]], .024, 6); b.tube([[0, .82, .85], [0, .36, .34], [0, .30, -.1]], .03, 6); b.tube([[0, .36, .34], [0, .86, .22]], .026, 6); b.tube([[-.52, .34, -.42], [.52, .34, -.42]], .022, 6);
    b.paint(PAL.ink); b.tube([[-.25, 1.06, .66], [-.13, 1.05, .80], [.13, 1.05, .80], [.25, 1.06, .66]], .018, 6); b.box({ w: .16, h: .06, d: .26, y: .87, z: .2, ch: .025 }); b.paint(PAL.steel, { gloss: .35 }); b.at({ y: .36, z: .34, rz: H }, () => b.cyl({ r: .09, h: .03, y: -.015, seg: 10 })); for (const s of [-1, 1]) b.box({ w: .1, h: .025, d: .07, x: s * .11, y: .34 + s * .13, z: .34 + s * .05 });
    b.paint(c, { gloss: .14 }); b.box({ w: .92, h: .1, d: .84, y: .32, z: -.34, ch: .03 }); b.box({ w: .92, h: .62, d: .1, y: .42, z: -.74, ch: .035 }); for (const s of [-1, 1]) b.box({ w: .07, h: .34, d: .62, x: s * .44, y: .40, z: -.44, ch: .025 }); b.paint(PAL.cream); b.box({ w: .78, h: .16, d: .46, y: .5, z: -.44, ch: .05 }); b.box({ w: .78, h: .42, d: .1, y: .66, z: -.65, ch: .04 });
    const arc = (r, y0, z0) => Array.from({ length: 7 }, (_, i) => { const a = -.25 + i / 6 * 1.75; return [y0 + Math.cos(a) * r, z0 - Math.sin(a) * r]; }), A = arc(.86, 1.0, .06); // the hood: a quarter of a drum over the bench
    for (let i = 0; i < 6; i++) { const [y0, z0] = A[i], [y1, z1] = A[i + 1]; for (const s of [1, -1]) { b.paint(i % 2 ? PAL.cream : c, { k: s > 0 ? 1 : .8 }); const o = s * .008; b.quad([-.5, y0 + o, z0 - o], [.5, y0 + o, z0 - o], [.5, y1 + o, z1 - o], [-.5, y1 + o, z1 - o], [0, s, -s]); } } b.paint(PAL.steel, { gloss: .3 }); for (const s of [-1, 1]) for (const i of [0, 3, 6]) b.tube([[s * .5, A[i][0], A[i][1]], [s * .47, .7, -.5]], .011, 4);
    b.paint(PAL.lamp, { glow: .9 }); b.ball({ r: .05, y: .82, z: 1.0, seg: 8, rows: 6 });
  },
  /** Balloons on a bottle of gas, and a crate to stand on. */
  balloons(b, q) {
    b.paint(PAL.umber); b.box({ w: .5, h: .3, d: .4, ch: .015 }); b.paint(PAL.copper, { gloss: .2 }); pot(b, [[.1, 0], [.11, .02], [.11, .62], [.07, .72], [.03, .74], [.03, .8]], 10, { x: .42, z: .05 }); const n = 15;
    for (let i = 0; i < n; i++) { const a = i * 2.4, r = .12 + .40 * Math.sqrt(i / n), y = 1.98 + .42 * (1 - i / n) + q() * .16, x = Math.cos(a) * r, z = Math.sin(a) * r; b.paint(PAL.cream); b.tube([[0, .3, 0], [x * .5, 1.1, z * .5], [x, y - .17, z]], .004, 3, { capStart: false, capEnd: false }); b.paint(GAY[(i * 3) % 7], { gloss: .16 }); b.loft([[.006, -.17], [.03, -.15], [.085, -.09], [.13, .0], [.125, .07], [.08, .13], [.01, .155]].map(([w, h]) => ring({ x, y: y + h, z, rx: w, n: Q.low ? 7 : 10 }))); }
  },
  /** A telescope for a coin. */
  scope(b) {
    b.paint(PAL.slate); pot(b, [[.24, 0], [.24, .05], [.08, .1], [.06, .95], [.11, 1.0], [.11, 1.12]], SEG); b.paint(PAL.steel, { gloss: .35 }); b.at({ y: 1.33, rx: .06 }, () => { b.box({ w: .34, h: .2, d: .3, y: -.13, z: -.04, ch: .07 }); for (const s of [-1, 1]) { b.at({ x: s * .085, y: -.01, z: .06, rx: H }, () => pot(b, [[.06, 0], [.075, .04], [.085, .2], [.092, .2], [.092, .24], [.07, .24]], 12)); b.paint(PAL.ink); b.at({ x: s * .07, z: -.2, rx: H }, () => b.cyl({ r: .035, h: .08, y: -.02, seg: 9 })); b.paint(PAL.steel, { gloss: .35 }); } }); b.paint(PAL.cab); b.box({ w: .14, h: .08, d: .02, y: 1.02, z: -.112, ch: .006 });
  },
  /** Two telephones back to back, glass between the posts. */
  phone(b, q, s) {
    b.paint(PAL.slate); b.box({ w: .9, h: .06, d: .8, ch: .015 }); for (const x of [-.42, .42]) b.box({ w: .07, h: 2.1, d: .7, x, y: .04, ch: .015 }); b.box({ w: .92, h: .3, d: .82, y: 2.1, ch: .03 }); b.paint(PAL.steel, { gloss: .3, k: .85 }); b.box({ w: .78, h: 1.4, d: .06, y: .72, z: -.02, ch: .01 }); b.paint(PAL.glassTeal, { gloss: .5 }); for (const u of [-1, 1]) { b.quad([u * .458, .8, -.27], [u * .458, 2.0, -.27], [u * .458, 2.0, .27], [u * .458, .8, .27], [u, 0, 0]); }
    b.paint(PAL.ink); b.box({ w: .3, h: .56, d: .12, x: .06, y: 1.05, z: .06, ch: .02 }); b.paint(PAL.steel, { gloss: .35 }); for (let i = 0; i < 12; i++) b.box({ w: .032, h: .032, d: .01, x: .04 + (i % 3) * .045, y: 1.35 - Math.floor(i / 3) * .046, z: .122, ch: .004 }); b.box({ w: .12, h: .05, d: .02, x: .06, y: 1.1, z: .12, ch: .005 });
    b.paint(PAL.ink); b.box({ w: .05, h: .24, d: .05, x: -.16, y: 1.2, z: .12, ch: .02 }); for (const y of [1.18, 1.40]) b.ball({ r: .038, x: -.16, y, z: .13, seg: 7, rows: 5 }); b.tube([[-.16, 1.17, .12], [-.2, .9, .16], [-.05, .84, .16], [.03, 1.06, .1]], .009, 4); b.paint(PAL.steel); b.box({ w: .7, h: .03, d: .24, y: .86, z: .12, ch: .008 }); s.word(b, 'phone', { y: 2.25, z: .414 }, .8, .2);
  },
};
/** How much room each of them takes, width and depth; [x, z] of the middle when that is not where the model has its zero. */
const SIZE = { flowers: [2.5, 1.1], books: [2.4, 1.5, 0, -.2], presents: [2.2, .95], easels: [2.7, 1.2, 0, .1], chess: [2.1, .9], piano: [1.7, 1.4, 0, .27], drinks: [1.04, .78], claw: [1.0, 1.1, 0, .06], photos: [1.74, .98], sweets: [1.24, .4], scooters: [2.2, 1.2], pedicab: [1.2, 2.4, 0, .28], balloons: [1.0, .7], scope: [.5, .5], phone: [.96, .86] };
const KERB = { w: [-7.6, -H], e: [6.6, H] };
/** Kerb: [model, side, z]. Wall: [model, building, wall, metres along it]. Open ground: [model, x, z, heading]. */
const PLACES = [
  ['flowers', 'w', -48.2], ['presents', 'w', 107.6], ['scooters', 'w', -134], ['balloons', 'w', 126], ['books', 'w', 178.2], ['easels', 'w', -186], ['pedicab', 'w', 42.6, 0], ['phone', 'w', 69], ['phone', 'w', -30], ['scooters', 'w', -194.4], ['presents', 'w', -57.8],
  ['books', 'e', -108], ['flowers', 'e', 61], ['easels', 'e', -39.4], ['presents', 'e', -51.4], ['scooters', 'e', -218.6], ['phone', 'e', -136], ['pedicab', 'e', 16.2, 0], ['balloons', 'e', -30], ['flowers', 'e', -201.2], ['phone', 'e', 142], ['books', 'e', 206.4], ['scooters', 'e', 116],
  ['drinks', 'paramount', 1, 14.4], ['claw', 'paramount', 1, 15.8], ['photos', 'marriott', 1, 35.2], ['sweets', 'astor', 1, 34.4], ['drinks', 'b1540', 3, 24], ['sweets', 'b1540', 3, 40], ['claw', 'palace', 3, 7], ['drinks', 'palace', 3, 8.6], ['photos', 'e47', 3, 21], ['drinks', 'ts2', 1, 29], ['claw', 'ts2', 1, 44], ['sweets', 'w46b', 1, 13.6], ['photos', 'ts3', 1, 32], ['sweets', 'e47', 3, 39.6],
  ['piano', -18.4, -104.6, .5], ['chess', -23.6, -101.4, .9], ['chess', -25.2, -98.6, .3], ['scope', -16, -121.4, 2.8], ['scope', 14.4, 145.6, -2.6], ['piano', 24.2, 134.6, -.6], ['chess', 27.6, 142.2, .5], ['chess', 24.6, 143.2, 1.4], ['easels', 26.6, 99, -1.2], ['flowers', 40, 200, -1.5], ['balloons', 38.6, 186, 0], ['easels', 35.6, 174.6, -1.4],
];
/** Where they came to stand: { type, x, z, yaw }. */
export const STALLS = [];

export function build(ctx) {
  const { free, roomy, atWall, taken } = ROOM; if (!free) return; const groups = new Map(), D = ctx.decals;
  const area = (x, z) => { const k = `${Math.max(0, Math.min(6, Math.floor((z + 280) / 80)))}${x < -34 ? 'w' : x > 34 ? 'e' : 'c'}`; let b = groups.get(k); if (!b) groups.set(k, b = new Builder()); return b; };
  const SAY = { drinks: ['Cold drinks', PAL.cream, null], claw: ['Try again', PAL.cab, null], photos: ['Photos', PAL.oxblood, null], phone: ['Phone', PAL.cream, null] };
  const S = {
    n: 0,
    word(b, key, t, w, h) { const [text, hex] = SAY[key]; b.push(t); D.place(b.M.clone(), w, h, D.art('stall:' + key, Math.round(w * 260), Math.round(h * 260), (g, pw, ph) => { g.clearRect(0, 0, pw, ph); g.fillStyle = css(hex); g.font = `800 ${Math.round(ph * .74)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, pw / 2, ph * .54, pw * .94); }), { glow: .3 }); b.pop(); },
    /** A small painting: a few shapes with a hill, a tower or a bowl of fruit in them. */
    picture(b, i, w, h, y, z) {
      const X = -w / 2, Y = y - h / 2, r = (hex, x0, y0, x1, y1, d) => { b.paint(hex); b.rect(X + x0 * w, Y + y0 * h, X + x1 * w, Y + y1 * h, z + d); }, o = (hex, x, yy, s, d) => { b.paint(hex); disc(b, X + x * w, Y + yy * h, z + d, s * w, 14); }, t = (hex, P, d) => { b.paint(hex); b.face(P.map(([x, yy]) => [X + x * w, Y + yy * h, z + d]), [0, 0, 1]); };
      if (i === 0) { r(SKY, 0, 0, 1, 1, 0); o(PAL.cab, .7, .74, .14, .001); t(PAL.copper, [[0, 0], [1, 0], [1, .3], [.4, .5], [0, .34]], .002); t(PAL.bottle, [[0, 0], [1, 0], [1, .18], [.62, .3], [0, .14]], .003); }
      else if (i === 1) { r(PINK, 0, 0, 1, 1, 0); for (let k = 0; k < 6; k++) r([PAL.navy, VIOLET][k % 2], .04 + k * .16, 0, .16 + k * .16, .3 + ((k * 7) % 5) * .11, .001 + k * .0002); r(PAL.navy, .44, .3, .56, .84, .003); }
      else if (i === 2) { r(PAL.cream, 0, 0, 1, 1, 0); r(PAL.ochre, 0, 0, 1, .34, .001); o(PAL.red, .36, .42, .17, .002); o(ORANGE, .62, .40, .16, .003); o(PAL.copper, .5, .56, .14, .0015); t(PAL.navy, [[.14, .38], [.86, .38], [.7, .18], [.3, .18]], .004); }
      else if (i === 3) { r(PAL.navy, 0, 0, 1, 1, 0); for (let k = 0; k < 9; k++) o(PAL.cab, .1 + ((k * 37) % 83) / 100, .4 + ((k * 53) % 55) / 100, .016 + (k % 3) * .008, .001); o(PAL.cream, .26, .8, .1, .002); t(PAL.ink, [[0, 0], [1, 0], [1, .24], [.7, .36], [.3, .2], [0, .3]], .003); }
      else if (i === 4) { r(PAL.copper, 0, 0, 1, 1, 0); r(PAL.bone, .4, 0, .6, .3, .001); for (const [x, yy, s] of [[.5, .62, .26], [.32, .5, .17], [.68, .5, .17]]) o(PAL.bottle, x, yy, s, .002); for (let k = 0; k < 7; k++) o(PAL.red, .28 + ((k * 29) % 47) / 100, .44 + ((k * 17) % 33) / 100, .03, .003); }
      else { r(PAL.cab, 0, 0, 1, 1, 0); o(PAL.skinB, .5, .56, .2, .001); o(PAL.umber, .5, .66, .21, .0008); t(PAL.red, [[.18, 0], [.82, 0], [.68, .36], [.32, .36]], .0005); o(PAL.ink, .43, .57, .02, .002); o(PAL.ink, .57, .57, .02, .002); }
    },
  };
  PLACES.forEach(([type, a, c, d], n) => {
    let x, z, ry; const [w, deep, ox = 0, oz = 0] = SIZE[type], wall = typeof a === 'string' && !KERB[a];
    if (wall) [x, z, ry] = atWall(a, c, d, deep / 2 - oz + .07); else if (KERB[a]) { x = KERB[a][0]; z = c; ry = d ?? KERB[a][1]; } else [x, z, ry] = [a, c, d];
    // A step to one side if something stands there already; nothing at all if that does not help.
    const P = wall && BUILDINGS[a].poly, D = wall ? doors(a, c, Math.hypot(P[(c + 1) % P.length][0] - P[c][0], P[(c + 1) % P.length][1] - P[c][1])) : [];
    const s = Math.sin(ry), k = Math.cos(ry), mid = (X, Z) => [X + ox * k + oz * s, Z - ox * s + oz * k], R = wall ? deep / 2 : Math.max(Math.min(w, deep) / 2, Math.max(w, deep) * .34), side = wall ? [Math.cos(ry), -Math.sin(ry)] : [0, 1];
    const go = [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3].find((o) => { const [X, Z] = mid(x + side[0] * o, z + side[1] * o); return !D.some(([p, q]) => d + o + w / 2 + .2 > p && d + o - w / 2 - .2 < q) && free(X, Z, R) && roomy(X, Z, w, deep, ry, .05); }); if (go === undefined) return;
    x += side[0] * go; z += side[1] * go; const [X, Z] = mid(x, z), b = area(x, z); S.n = n; b.push({ x, y: groundY(x, z), z, ry }); M[type](b, rng(900 + n * 17), S); b.pop();
    ctx.collide.box(X, Z, w, deep, ry); taken.push({ x: X, z: Z, r: Math.max(w, deep) / 2 }); STALLS.push({ type, x: X, z: Z, yaw: ry });
  });
  for (const [k, b] of groups) ctx.add('stalls-' + k, b, { cast: true });
}
