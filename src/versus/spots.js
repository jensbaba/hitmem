// WHAT STANDS IN THE STREET WHEN YOU PLAY AGAINST EACH OTHER. Dealt anew every round from the seed, the same for everybody, taken away again afterwards.
//
//   seller    a table with hats and odds and ends, and the man who sells them        phone     buys a place, or a lie about a place
//   box       the cupboard behind the big screens                                      hole      a manhole; two and two belong together
//   valve     lets the steam out                                                       plinth    somebody ought to be standing on it
//   scout     somebody who sees a lot and can be paid for it                           dump      a dumpster of the street's own, big enough for one
//   food      a cart of the street's own                                               drop      an envelope that somebody lost
//   job       an errand (rules.js JOBS), out                                           a way out: subway stairs or a waiting cab
import * as THREE from 'three';
import { PAL, paint } from '../style.js';
import { Builder, Decals, FONT, mix, ring, rng } from '../kit.js';
import { BUILDINGS, CURB, LANES, RECRUIT, TKTS, STREETS, crossZ, groundY, isRoad } from '../layout.js';
import { CARTS, FURNITURE, MAILBOXES } from '../city/props.js';
import { TRASH } from '../city/trash.js';
import { STAIR_HALF, SUBWAYS } from '../city/ground.js';
import { HIDEOUTS } from '../city/hideout.js';
import { GROUPS, walkGrid } from '../paths.js';
import { PEOPLE } from '../people.js';
import { FACES, HATS } from './wear.js';
import { CHASE, JOBS, RING } from './rules.js';

const PI = Math.PI, TAU = PI * 2, css = (hex) => '#' + hex.toString(16).padStart(6, '0'), lerp = (a, b, k) => a + (b - a) * k;
const segDist = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
/** Metres to the edge of the nearest ribbon people walk on; below 0 one stands in it. */
function gap(x, z) { let d = 99; for (const [, p, half] of LANES) for (let i = 1; i < p.length; i++) d = Math.min(d, segDist(x, z, p[i - 1], p[i]) - half); for (const s of STREETS) for (const c of crossZ(s)) d = Math.min(d, Math.abs(z - c) - 1.35); return d; }
const inBox = (x, z, r, a, b, c, d) => x + r > a && x - r < c && z + r > b && z - r < d;

// ───────────────────────── the models ─────────────────────────
const STEEL = { gloss: .4 };
const MODEL = {
  phone(b) { // a pay phone on its post, between two short wings
    b.paint(PAL.steel, STEEL); b.box({ w: .15, h: .92, d: .13, ch: .02 }); b.box({ w: .36, h: .035, d: .32, ch: .012 }); b.paint(PAL.slate, { gloss: .25 }); b.box({ w: .60, h: 1.18, d: .07, y: .86, z: -.13, ch: .02 });
    b.paint(PAL.steel, STEEL); for (const x of [-1, 1]) { b.at({ x: x * .30, ry: -PI / 2 }, () => b.extrude([[-.15, .90], [.18, 1.00], [.24, 1.12], [.24, 1.72], [.15, 1.98], [-.15, 1.98]], .035)); }
    b.paint(PAL.soot, { gloss: .3 }); b.box({ w: .72, h: .17, d: .46, y: 1.97, z: .035, ch: .03 }); b.paint(PAL.lamp, { glow: 1.1 }); b.box({ w: .42, h: .02, d: .10, y: 1.955, z: .06 });
    b.paint(PAL.ink, { gloss: .35, k: 1.4 }); b.box({ w: .33, h: .56, d: .13, y: 1.14, z: -.04, ch: .02 }); b.paint(PAL.steel, { gloss: .5 }); b.box({ w: .17, h: .19, d: .012, x: .055, y: 1.36, z: .032, ch: .004 }); b.paint(PAL.soot); for (let i = 0; i < 12; i++) b.box({ w: .034, h: .028, d: .012, x: .055 + (i % 3 - 1) * .046, y: 1.378 + Math.floor(i / 3) * .041, z: .040, ch: .004 });
    b.paint(PAL.steel, { gloss: .5 }); b.box({ w: .20, h: .055, d: .035, x: .03, y: 1.18, z: .035, ch: .008 }); b.box({ w: .05, h: .035, d: .05, x: -.105, y: 1.56, z: .045, ch: .008 }); b.box({ w: .05, h: .035, d: .05, x: -.105, y: 1.37, z: .045, ch: .008 });
    b.paint(PAL.ink, { gloss: .5, k: 1.2 }); b.tube([[-.105, 1.62, .085], [-.105, 1.60, .070], [-.105, 1.48, .075], [-.105, 1.36, .070], [-.105, 1.335, .085]], (t) => .017 + .011 * Math.abs(t * 2 - 1) ** 3, 8);
    b.paint(PAL.steel, { gloss: .5 }); const C = []; for (let i = 0; i <= 26; i++) { const t = i / 26; C.push([-.105 + Math.sin(t * 60) * .008 + t * .06, 1.335 - Math.sin(t * PI) * .22 - t * .10, .075 + Math.cos(t * 60) * .008]); } b.tube(C, .0055, 5);
  },
  box(b) { // a street cupboard with its door open: little lamps, cables, an aerial
    b.paint(mix(PAL.slate, PAL.bottle, .35), { gloss: .15 }); b.box({ w: .92, h: .10, d: .52, ch: .02 }); b.box({ w: .84, h: 1.16, d: .06, y: .10, z: -.19, ch: .02 }); for (const x of [-1, 1]) b.box({ w: .06, h: 1.16, d: .44, x: x * .39, y: .10, ch: .02 }); b.box({ w: .84, h: .06, d: .44, y: .10, ch: .02 }); b.box({ w: .94, h: .07, d: .54, y: 1.25, ch: .025 });
    b.at({ x: .42, z: .22, ry: 1.95 }, () => { b.box({ w: .78, h: 1.10, d: .035, x: .39, y: .13, ch: .012 }); b.paint(PAL.steel, STEEL); b.box({ w: .03, h: .14, d: .03, x: .72, y: .62, z: .03, ch: .008 }); });
    b.paint(PAL.ink, { k: 1.3 }); b.box({ w: .70, h: 1.02, d: .24, y: .17, z: -.05, ch: .012 }); b.paint(PAL.soot, { gloss: .4 }); for (let i = 0; i < 5; i++) b.box({ w: .62, h: .115, d: .02, y: .24 + i * .185, z: .078, ch: .006 });
    const rnd = rng(12); for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) { b.paint([PAL.lamp, PAL.cab, PAL.copper, PAL.red][Math.floor(rnd() * 4)], { glow: rnd() < .6 ? 1.7 : .1 }); b.box({ w: .022, h: .022, d: .008, x: -.25 + j * .05, y: .285 + i * .185, z: .092, ch: .003 }); }
    b.paint(PAL.cab); b.box({ w: .15, h: .07, d: .012, x: .20, y: .262, z: .092, ch: .003 }); for (const [x, c] of [[.16, PAL.red], [.23, PAL.cream], [.29, PAL.denim]]) { b.paint(c); b.tube([[x, .92, .09], [x + .02, .74, .15], [x - .10, .52, .14], [x - .03, .36, .09]], .011, 6); }
    b.paint(PAL.steel, STEEL); b.cyl({ r: .014, h: .95, x: -.32, y: 1.30, z: -.10, seg: 7 }); for (let i = 0; i < 4; i++) b.at({ x: -.32, y: 1.78 + i * .11, z: -.10, rz: PI / 2 }, () => b.cyl({ r: .006, h: .34 - i * .06, y: -.17 + i * .03, seg: 5 }));
  },
  hole(b) { // an iron cover in a yellow ring, a little open
    b.paint(PAL.cab, { k: .92 }); b.loft([[.47, .002], [.47, .016], [.39, .020], [.385, .004]].map(([r, y]) => ring({ y, rx: r, n: 28 })), { capStart: false, capEnd: false }); b.paint(PAL.ink, { k: .45 }); b.loft([ring({ y: .008, rx: .388, n: 24 }), ring({ y: .0085, rx: .01, n: 24 })], { capStart: false });
  },
  lid(b) { b.paint(PAL.umber, { k: .85, gloss: .35 }); b.cyl({ r: .375, h: .034, seg: 26, ch: .006 }); b.paint(PAL.granite, { k: .75, gloss: .35 }); for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i * i + j * j < 11) b.box({ w: .052, h: .008, d: .052, x: i * .092, y: .033, z: j * .092, ch: .003 }); },
  valve(b) { // a red stand pipe with a hand wheel
    b.paint(PAL.soot); b.cyl({ r: .17, h: .04, seg: 14, ch: .01 }); b.paint(mix(PAL.red, PAL.oxblood, .3), { gloss: .2 }); b.cyl({ r: .075, h: .86, y: .03, seg: 14 }); for (const y of [.12, .62, .82]) b.cyl({ r: .11, h: .055, y, seg: 14, ch: .012 }); b.tube([[0, .42, 0], [.16, .42, 0], [.24, .46, 0], [.25, .58, 0]], .055, 10); b.paint(PAL.soot); b.cyl({ r: .07, h: .04, x: .25, y: .58, seg: 12 });
    b.at({ y: .97, z: 0 }, () => { b.paint(PAL.steel, STEEL); b.cyl({ r: .018, h: .16, y: -.10, seg: 8 }); b.paint(PAL.cab); const P = []; for (let i = 0; i <= 20; i++) P.push([Math.cos(i / 20 * TAU) * .17, .05, Math.sin(i / 20 * TAU) * .17]); b.tube(P, .017, 7, { capStart: false, capEnd: false }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; b.tube([[0, .05, 0], [Math.cos(a) * .165, .05, Math.sin(a) * .165]], .011, 5); } });
  },
  plinth(b) { // where a living statue takes his break: an empty plinth, a bowl with coins
    b.paint(PAL.granite, { k: 1.1 }); b.box({ w: .92, h: .10, d: .92, ch: .025 }); b.paint(PAL.limestone); b.box({ w: .78, h: .20, d: .78, y: .10, ch: .02 }); b.paint(PAL.granite, { k: 1.1 }); b.box({ w: .88, h: .08, d: .88, y: .30, ch: .03 }); b.paint(mix(PAL.umber, PAL.ochre, .5), { gloss: .5 }); b.box({ w: .34, h: .09, d: .012, y: .155, z: .394, ch: .004 });
    b.at({ x: .20, z: .64 }, () => { b.paint(PAL.umber, { k: .9 }); b.lathe([[.06, 0], [.14, .05], [.155, .085], [.145, .085], [.12, .045], [.01, .02]], 16); b.paint(PAL.ochre, { gloss: .6 }); const r = rng(5); for (let i = 0; i < 9; i++) b.at({ x: (r() - .5) * .14, y: .038 + r() * .02, z: (r() - .5) * .14, rx: r() * .5, rz: r() * .5 }, () => b.cyl({ r: .014, h: .004, seg: 9 })); });
  },
  crate(b) { b.paint(PAL.sand, { k: .95 }); for (const y of [0, .15, .30]) for (const z of [-.19, .19]) b.box({ w: .46, h: .115, d: .022, y, z, ch: .004 }); for (const y of [0, .15, .30]) for (const x of [-.22, .22]) b.box({ w: .022, h: .115, d: .36, x, y, ch: .004 }); b.paint(PAL.sand, { k: 1.1 }); for (let i = 0; i < 4; i++) b.box({ w: .105, h: .02, d: .42, x: -.172 + i * .115, y: .415, ch: .004 }); },
  drop(b) { b.at({ y: .012, rz: .06 }, () => { b.paint(PAL.cream); b.box({ w: .27, h: .022, d: .165, ch: .006 }); b.paint(mix(PAL.copper, PAL.cream, .35)); for (let i = 0; i < 3; i++) b.box({ w: .15, h: .004, d: .07, x: .08 + i * .018, y: .008 + i * .004, z: .01 * i, ch: .001 }); b.paint(PAL.bone, { k: .86 }); b.face([[-.13, .0235, -.08], [.12, .0235, -.08], [0, .0235, .02]], [0, 1, 0]); }); },
  case(b) { b.paint(mix(PAL.umber, PAL.oxblood, .35), { gloss: .25 }); b.box({ w: .46, h: .34, d: .13, y: .012, ch: .022 }); b.paint(PAL.umber, { k: .6 }); b.box({ w: .468, h: .014, d: .138, y: .225 }); b.paint(PAL.ochre, { gloss: .6 }); for (const x of [-.14, .14]) b.box({ w: .035, h: .040, d: .012, x, y: .215, z: .068, ch: .004 }); b.paint(PAL.ink); b.tube([[-.075, .35, 0], [-.07, .395, 0], [0, .405, 0], [.07, .395, 0], [.075, .35, 0]], .011, 6); },
  photo(b) { b.paint(PAL.soot, { gloss: .2 }); b.cyl({ r: .16, h: .035, seg: 16, ch: .01 }); b.cyl({ r: .026, h: 1.42, y: .02, seg: 9 }); b.box({ w: .52, h: .52, d: .05, y: 1.36, ch: .03 }); },
  map(b) { b.paint(PAL.slate, { gloss: .25 }); b.box({ w: .78, h: .09, d: .22, ch: .02 }); b.paint(PAL.soot, { gloss: .3 }); b.box({ w: .70, h: 2.02, d: .11, y: .08, ch: .025 }); b.paint(PAL.cab); b.box({ w: .702, h: .05, d: .114, y: 1.78 }); },
  table(b) {
    b.paint(PAL.steel, STEEL); for (const s of [-1, 1]) { b.tube([[s * .78, 0, -.28], [s * .62, .76, .24]], .016, 6); b.tube([[s * .78, 0, .28], [s * .62, .76, -.24]], .016, 6); } b.paint(mix(PAL.oxblood, PAL.red, .3)); b.box({ w: 1.80, h: .035, d: .74, y: .76, ch: .012 });
    const n = 18; for (const z of [-1, 1]) for (let i = 0; i < n; i++) { const x0 = -.9 + i / n * 1.8, x1 = x0 + 1.8 / n, w = (i % 2 ? .012 : -.012); b.paint(i % 2 ? mix(PAL.oxblood, PAL.red, .3) : mix(PAL.oxblood, PAL.red, .12)); b.quad([x0, .50, z * .372 + w], [x1, .50, z * .372 - w], [x1, .78, z * .371], [x0, .78, z * .371], [0, 0, z]); }
    // On the table: glasses in a row, small boxes, three hats on their stands.
    const it = (k) => HATS.find((h) => h.key === k).make, stand = (x, z, h, k, ry = 0) => { b.paint(PAL.sand); b.cyl({ r: .055, h: .015, x, y: .795, z, seg: 12 }); b.cyl({ r: .014, h, x, y: .80, z, seg: 7 }); b.ball({ r: .085, x, y: .80 + h + .05, z, seg: 12, rows: 8 }); b.at({ x, y: .80 + h - .13, z: z - .028, ry }, () => it(k)(b)); };
    stand(-.66, -.08, .16, 'crown', .2); stand(-.30, -.12, .10, 'cowboy', -.2); stand(.08, -.10, .15, 'taxi', .5); for (let i = 0; i < 4; i++) { b.at({ x: .40 + (i % 2) * .22, y: .72 + (i > 1 ? .02 : 0), z: i > 1 ? .02 : -.26, ry: .1 * (i - 1) }, () => (i % 2 ? FACES[2] : FACES[1]).make(b)); }
    const Q = rng(31); for (let i = 0; i < 7; i++) { b.paint([PAL.red, PAL.navy, PAL.cab, PAL.copper, PAL.cream][i % 5]); b.at({ x: -.72 + i * .11, y: .796, z: .24, ry: (Q() - .5) * .5 }, () => b.box({ w: .075, h: .05 + Q() * .05, d: .055, ch: .006 })); } for (let i = 0; i < 4; i++) { b.paint([PAL.bone, PAL.camel, PAL.oxblood, PAL.denim][i]); b.box({ w: .24, h: .022, d: .17, x: .72, y: .796 + i * .022, z: .20, ch: .008 }); }
    // Behind him a rail with coats and scarves, and hats on pegs.
    b.at({ z: -1.12 }, () => {
      b.paint(PAL.soot, { gloss: .3 }); for (const x of [-.92, .92]) { b.cyl({ r: .02, h: 1.86, x, seg: 8 }); b.box({ w: .06, h: .035, d: .52, x, ch: .01 }); } b.at({ x: -.94, y: 1.84, rz: -PI / 2 }, () => b.cyl({ r: .018, h: 1.88, seg: 8 })); const C = [PAL.navy, PAL.camel, PAL.oxblood, PAL.bottle, PAL.slate, mix(PAL.cab, PAL.ochre, .5), PAL.umber, PAL.denim];
      for (let i = 0; i < 8; i++) { const x = -.76 + i * .215, l = .78 + (i * 7 % 4) * .09; b.paint(PAL.steel, STEEL); b.tube([[x, 1.86, 0], [x, 1.80, 0], [x, 1.775, 0]], .006, 5); b.paint(C[i], { k: .95 }); b.loft([[1.78, .035, .08], [1.73, .055, .20], [1.55, .062, .205], [1.20, .066, .19], [1.78 - l, .075, .215]].map(([y, rx, rz]) => ring({ x, y, rx, rz, n: 12 }))); }
      for (const [x, k] of [[-.62, 'bucket'], [-.10, 'bowler'], [.44, 'cap']]) b.at({ x, y: 1.70, z: .02, ry: .3 }, () => it(k)(b));
    });
  },
};
/** Words and pictures on them, cut out of one sheet: [model, width, height, frame, drawing]. */
const LABELS = (D) => {
  const plate = (key, w, h, bg, fg, draw) => D.art('vs:' + key, w, h, (g) => { g.fillStyle = css(bg); g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = css(fg); draw(g, w, h); }), text = (s, px) => (g, w, h) => { g.font = `800 ${px}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h * .56); };
  return {
    phone: [[.62, .115, { y: 2.055, z: .271 }, plate('phone', 300, 56, PAL.navy, PAL.cream, text('PHONE', 40)), .55]],
    box: [[.34, .10, { x: 0, y: 1.285, z: .2715 }, plate('screens', 256, 76, PAL.cab, PAL.ink, text('SCREENS', 44)), .1]],
    photo: [[.44, .44, { y: 1.62, z: .0262 }, plate('photo', 256, 256, PAL.denim, PAL.cream, (g) => { g.beginPath(); g.roundRect(34, 78, 188, 128, 20); g.roundRect(92, 52, 72, 44, 12); g.fill(); g.fillStyle = css(PAL.denim); g.beginPath(); g.arc(128, 142, 46, 0, 7); g.fill(); g.fillStyle = css(PAL.cream); g.beginPath(); g.arc(128, 142, 31, 0, 7); g.fill(); g.fillStyle = css(PAL.denim); g.beginPath(); g.arc(196, 104, 9, 0, 7); g.fill(); }), .2]],
    map: [1, -1].map((s) => [.62, 1.56, { y: 1.0, z: s * .0565, ry: s > 0 ? 0 : PI }, plate('map', 248, 624, mix(PAL.cream, PAL.bone, .4), PAL.ink, (g, w, h) => {
      const X = (x) => 28 + (x + 100) / 205 * 192, Z = (z) => 70 + (z + 240) / 492 * 520; g.fillStyle = css(mix(PAL.concrete, PAL.cream, .45)); for (const b of Object.values(BUILDINGS)) { g.beginPath(); b.poly.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.fill(); }
      g.fillStyle = css(PAL.ink); g.font = `800 30px ${FONT}`; g.textAlign = 'left'; g.fillText('Times Sq', 28, 44); g.font = `800 17px ${FONT}`; g.textAlign = 'right'; for (const s of STREETS) g.fillText('W ' + s.n, w - 8, Z(s.z) + 6); g.fillStyle = css(PAL.red); for (const s of SUBWAYS) { g.beginPath(); g.arc(X(s.x), Z((s.z0 + s.z1) / 2), 9, 0, 7); g.fill(); }
    }), .35]),
  };
};
const CAP = { hole: 8, lid: 8, drop: 8 };

// ───────────────────────── places ─────────────────────────
export class Spots {
  constructor(ctx) {
    this.ctx = ctx; this.list = []; this.jobs = []; this.outs = []; this.solids = new Set(); this.actors = []; this.group = new THREE.Group(); this.group.name = 'versus'; this.group.visible = false; ctx.scene.add(this.group);
    this.piles = {}; const D = new Decals(1024), L = LABELS(D);
    for (const [k, make] of Object.entries(MODEL)) { const b = new Builder(); make(b); const pile = [this.pile(b.geometry(), ctx.paintMat, CAP[k] || 6, k)]; this.piles[k] = pile; }
    const sheet = paint({ map: D.texture(), alphaTest: .5 }); for (const [k, list] of Object.entries(L)) { D.b = new Builder(); for (const [w, h, at, r, glow] of list) D.place(at, w, h, r, { glow }); this.piles[k].push(this.pile(D.b.geometry(), sheet, CAP[k] || 6, k)); }
    { const b = new Builder(); b.paint(mix(PAL.bone, PAL.white, .5)).ball({ r: 1, seg: 12, rows: 8 }); this.puffs = this.pile(b.geometry(), ctx.paintMat, ctx.low ? 60 : 130, 'puffs'); } this.clouds = []; this.prints = null;
    this.find();
  }
  pile(geo, mat, cap, name) { const m = new THREE.InstancedMesh(geo, mat, cap); m.name = 'versus-' + name; m.frustumCulled = false; m.count = 0; m.castShadow = name !== 'puffs' && name !== 'hole'; m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.group.add(m); return m; }

  /** Everywhere something could stand, found once while the street is as it was built: against the walls, on the open pavement, and flat in the ground. */
  find() {
    const C = this.ctx.collide, busy = (x, z, r) => FURNITURE.some((f) => Math.hypot(f.x - x, f.z - z) < f.r + r) || TRASH.some((f) => Math.hypot(f.x - x, f.z - z) < (f.r || .5) + r) || GROUPS.some((g) => Math.hypot(g[0] - x, g[1] - z) < 1.3 + r) || HIDEOUTS.some((h) => Math.hypot(h.x - x, h.z - z) < 2.4) || inBox(x, z, r, TKTS.x0 - 1.2, TKTS.zBack - 1.2, TKTS.x1 + 1.2, TKTS.zFront + 1.2) || inBox(x, z, r, RECRUIT.x0 - .8, RECRUIT.z0 - .8, RECRUIT.x1 + .8, RECRUIT.z1 + .8) || SUBWAYS.some((s) => inBox(x, z, r, s.x - 1.2, s.z0 - 1.8, s.x + 1.2, s.z1 + 1.8));
    this.walls = []; this.open = []; this.flat = [];
    for (const { poly } of Object.values(BUILDINGS)) for (let w = 0; w < poly.length; w++) {
      const a = poly[w], b = poly[(w + 1) % poly.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, nx = -uz, nz = ux;
      for (let u = 1.6; u < l - 1.6; u += 1.3) { const x = a[0] + ux * u + nx * .44, z = a[1] + uz * u + nz * .44; if (Math.abs(x) > 64 || z < -226 || z > 220 || isRoad(x, z) || busy(x, z, .4) || gap(x, z) < .30 || !C.clear(x, z, .40)) continue; this.walls.push([x, z, Math.atan2(nx, nz)]); }
    }
    for (let z = -224; z < 220; z += 1.7) for (let x = -58; x < 62; x += 1.7) {
      if (groundY(x, z) !== CURB || !C.clear(x, z, .62)) continue; const g = gap(x, z), solid = busy(x, z, .7); if (!solid && C.clear(x, z, .8)) this.flat.push([x, z]); if (!solid && g > .75 && C.clear(x, z, 1.15)) this.open.push([x, z]);
    }
  }
  /** Solid for as long as the round lasts. */
  solid(fn) { const C = this.ctx.collide, add = C._add, S = this.solids; C._add = function (o, ...r) { S.add(o); add.call(this, o, ...r); }; try { fn(C); } finally { delete C._add; } }

  /** T: terms of the round. */
  deal(seed, T) {
    this.clear(); const q = rng(seed ^ 0x2f6b), half = T.span / 2, mid = this.mid = T.span > 440 ? 0 : lerp(-228 + half, 216 - half, q()), inside = (z, m = 0) => Math.abs(z - mid) < half - m, shuffled = (L) => { const o = L.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
    const W = shuffled(this.walls.filter((s) => inside(s[1]))), O = shuffled(this.open.filter((s) => inside(s[1]))), F = shuffled(this.flat.filter((s) => inside(s[1]))), used = [], L = this.list, area = Math.max(1, T.span / 115);
    /** Up to n of them, `apart` metres from each other and clear of everything placed before. */
    const take = (list, n, apart, room, fn) => { const got = []; for (const relax of [1, .6, .3]) for (const s of list) { if (got.length >= n) return got; if (got.some((g) => Math.hypot(g[0] - s[0], g[1] - s[1]) < apart * relax) || used.some((u) => Math.hypot(u[0] - s[0], u[1] - s[1]) < u[2] + room)) continue; got.push(s); used.push([s[0], s[1], room]); fn(s, got.length - 1); } return got; };
    const add = (type, x, z, yaw = 0, more = {}) => { const o = { id: L.length, type, x, z, y: groundY(x, z), yaw, r: 1.35, until: 0, ...more }; L.push(o); return o; }, stay = (o, r) => { o.solid = r; this.solid((C) => C.circle(o.x, o.z, r)); };
    const town = !!T.street; // only the things to play with (things/), for whoever is out there without rivals
    // What stands there anyway comes first, so nothing is put before it.
    TRASH.forEach((d) => { if (d.kind === 'dumpster' && inside(d.z, -14)) { const n = Math.sin(d.yaw), k = Math.cos(d.yaw); if (!town) add('dump', d.x + n * .98, d.z + k * .98, d.yaw, { bx: d.x, bz: d.z, rim: d.rim, r: 1.5 }); used.push([d.x, d.z, 2.2]); } });
    for (const [x, z, ry, kind] of CARTS) if (inside(z)) { const d = kind === 'foodcart' ? 1.45 : 1.15; if (!town) add('food', x + Math.sin(ry) * d, z + Math.cos(ry) * d, ry, { kind }); used.push([x, z, 2]); }
    if (!town) {
    // A table needs three metres of open ground.
    const way = (x, z) => [PI / 2, -PI / 2].sort((a, b) => (x < 0 ? b - a : a - b)).find((a) => groundY(x + Math.sin(a) * 1.9, z) === CURB && this.ctx.collide.clearBox(x, z, 2.2, 2.9, a, .1)); // whoever buys stands on the pavement, not among the cabs
    take(O.filter(([x, z]) => way(x, z)), area > 2 ? 2 : 1, 90, 2.4, ([x, z]) => { const yaw = way(x, z), s = Math.sin(yaw), k = Math.cos(yaw), o = add('seller', x + s * .85, z + k * .85, yaw, { tx: x, tz: z, r: 1.9 }); this.solid((C) => { C.box(x, z, 1.86, .80, yaw); C.box(x - s * 1.12, z - k * 1.12, 1.95, .44, yaw); }); this.actors.push(this.person('man#8', x - s * .56, z - k * .56, yaw, ['foldArms', 'stand3', 'tapFoot', 'look2'], o)); });
    const wall = (type, n, apart, room, solid, more = {}) => take(W, Math.round(n), apart, room, ([x, z, yaw]) => { const o = add(type, x, z, yaw, more); if (solid) stay(o, solid); });
    wall('phone', 1.4 * area, 38, 1.5, .30); wall('box', Math.max(1, .8 * area), 60, 1.5, .38);
    take(W, Math.round(1.4 * area), 40, 1.6, ([x, z, yaw], i) => { const o = add('scout', x + Math.sin(yaw) * .1, z + Math.cos(yaw) * .1, yaw, { r: 1.7, hush: -1, seen: null }); this.actors.push(this.person(['man#3', 'woman#8', 'man#13', 'woman#2'][i % 4], o.x, o.z, yaw, ['foldArms', 'look2', 'phone', 'look3'], o)); });
    wall('valve', 1.3 * area, 36, 1.3, .22); take(O, Math.round(.9 * area) + 1, 45, 1.5, ([x, z], i) => { const o = add('plinth', x, z, x < 0 ? .5 : -.5, { r: 1.5 }); stay(o, .52); if (i % 2 && PEOPLE['act:bronze']) { o.statue = true; this.actors.push(this.statue(o)); } });
    // Manholes lie two and two, far enough apart to be worth it.
    { const n = Math.max(1, Math.round(1.1 * area)); for (let i = 0; i < n; i++) { const a = take(F, 1, 0, 1.4, () => {})[0]; if (!a) break; const b = take(F.filter((s) => { const d = Math.hypot(s[0] - a[0], s[1] - a[1]); return d > 42 && d < 110; }), 1, 0, 1.4, () => {})[0]; if (!b) break; const p = add('hole', a[0], a[1], 0, { r: 1.05 }), k = add('hole', b[0], b[1], 0, { r: 1.05 }); p.to = k.id; k.to = p.id; } }
    take(F, Math.round(1.8 * area), 26, 1.2, ([x, z]) => add('drop', x, z, q() * TAU, { r: 1.05 }));
    if (T.jobs) this.errands(T, q, W, O, take, add, stay, inside, used);
    }
    this.things?.deal(this, { H: this.things, seed, t0: T.t0 || 0, span: T.span, mid, area, inside, take, add, stay, solid: (fn) => this.solid(fn), walls: W, open: O, flat: F, used, actors: this.actors, person: (...a) => this.person(...a) }, T.street ? null : this.rival);
    if (T.mode !== RING) this.ways(T, q, inside, mid, half); this.lay(); this.group.visible = true; walkGrid(this.ctx.collide).reset();
  }
  errands(T, q, W, O, take, add, stay, inside, used) {
    const kinds = ['phone', 'photo', 'map', 'case', 'letter', 'meet'], turn = Math.floor(q() * 6), mails = MAILBOXES.filter((m) => inside(m[1])); let n = 0;
    for (let i = 0; n < T.spots && i < T.spots * 3; i++) {
      const k = kinds[(i + turn) % 6], j = JOBS.findIndex((o) => o.key === k), put = (x, z, yaw, more) => { const o = add('job', x, z, yaw, { job: j, no: n, done: false, r: 1.5, ...more }); this.jobs.push(o); n++; return o; }, far = (L) => L.filter((s) => this.jobs.every((o) => Math.hypot(o.x - s[0], o.z - s[1]) > 24));
      if (k === 'letter') { const m = mails.splice(Math.floor(q() * mails.length), 1)[0]; if (m && far([m]).length) put(m[0] + Math.sin(m[2]) * .8, m[1] + Math.cos(m[2]) * .8, m[2]); continue; }
      take(far(k === 'photo' ? O : W), 1, 0, 1.5, ([x, z, yaw = x < 0 ? PI / 2 : -PI / 2]) => { const o = put(x, z, yaw, { model: k === 'meet' ? null : k }); if (k === 'meet') this.actors.push(this.person(['woman#5', 'man#10', 'woman#12'][n % 3], x, z, yaw, ['look2', 'stand2', 'look3', 'tapFoot'], o)); else stay(o, { phone: .30, photo: .16, map: .36, case: .20 }[k]); });
    }
  }
  /** Ways out: stairs that are near enough, and cabs that wait in the side streets. */
  ways(T, q, inside, mid, half) {
    const add = (kind, x, z, yaw, name) => this.outs.push({ id: this.outs.length, type: 'out', kind, x, z, y: groundY(x, z), yaw, name, r: kind === 'cab' ? 2.7 : 1.5, on: false }); const cabs = (this.ctx.traffic?.cars || []).filter((c) => c.home && c.kind !== 'van' && Math.abs(c.home.z - mid) < half + 16).map((c) => ({ x: c.home.x, z: c.home.z, yaw: c.home.yaw, hw: c.hw })).sort((a, b) => a.x - b.x || a.z - b.z);
    const cab = (L) => { const c = L[Math.floor(q() * L.length)]; if (!c) return null; const s = Math.sign(STREETS.reduce((a, b) => (Math.abs(b.z - c.z) < Math.abs(a - c.z) ? b.z : a), 1e9) - c.z); add('cab', c.x, c.z - s * (c.hw + .75), c.yaw, 'Cab'); return c; };
    if (T.mode === CHASE) { cab(cabs); return; } const near = SUBWAYS.map((s) => ({ s, x: s.x, z: s.dir > 0 ? s.z0 - .55 : s.z1 + .55 })).filter((s) => Math.abs(s.z - mid) < half + 26);
    if (near.length) { const s = near[Math.floor(q() * near.length)]; add('stairs', s.x, s.z, s.s.dir > 0 ? 0 : PI, 'Subway'); } const first = this.outs[0]; while (this.outs.length < 2) { const far = cabs.filter((c) => this.outs.every((o) => Math.hypot(o.x - c.x, o.z - c.z) > 55)); if (!cab(far.length ? far : cabs)) break; } void first;
  }
  person(kind, x, z, yaw, clips, spot) { if (!PEOPLE[kind]) kind = kind.startsWith('woman') ? 'woman' : 'man'; const s = spot.id, K = PEOPLE[kind].clips; clips = clips.filter((c) => K[c]); if (!clips.length) clips = ['stand']; return spot.actor = { person: kind, spot, act: null, actAt: -9, face: null, at(t, o) { o.x = x; o.y = groundY(x, z); o.z = z; o.yaw = this.face !== null && t < this.faceTill ? this.face : yaw; o.pin = true; const n = Math.floor(t / 7.4 + s * .37), c = clips[n % clips.length], p = clips[(n + clips.length - 1) % clips.length], u = (t / 7.4 + s * .37) - n; o.clip = c; o.phase = t / 6.1; if (u < .06) { o.clip = p; o.clip2 = c; o.phase2 = t / 6.1; o.mix = u / .06; } if (this.act) { const v = (t - this.actAt) / this.actFor; if (v >= 0 && v < 1) { o.clip2 = this.act; o.phase2 = v; o.mix = Math.min(1, v * 8, (1 - v) * 8); } else if (v >= 1) this.act = null; } }, do(clip, t, sec) { if (!K[clip]) return; this.act = clip; this.actAt = t; this.actFor = sec; } }; }

  /** One who really is a statue: he nods for a coin, and stands. */
  statue(o) { const K = PEOPLE['act:bronze'].clips; return o.actor = { person: 'act:bronze', spot: o, act: null, actAt: -9, at(t, q) { q.x = o.x; q.y = o.y + .38; q.z = o.z; q.yaw = o.yaw; q.pin = true; q.clip = 'a_pose'; q.phase = .18; if (this.act) { const v = (t - this.actAt) / K[this.act].dur; if (v >= 0 && v < 1) { q.clip2 = this.act; q.phase2 = v; q.mix = Math.min(1, v * 8, (1 - v) * 8); } else if (v >= 1) this.act = null; } }, do(clip, t) { if (K[clip]) { this.act = clip; this.actAt = t; } } }; }
  /** Everything that does not move, into its place. */
  lay() {
    const M = new THREE.Matrix4(), n = {}, put = (k, x, y, z, ry) => { const i = n[k] = (n[k] ?? -1) + 1; M.makeRotationY(ry).setPosition(x, y, z); for (const m of this.piles[k]) if (i < m.instanceMatrix.count) m.setMatrixAt(i, M); return i; };
    for (const o of this.list) {
      if (o.type === 'seller') put('table', o.tx, groundY(o.tx, o.tz), o.tz, o.yaw); else if (o.type === 'scout') { /* a person */ } else if (o.type === 'hole') { put('hole', o.x, o.y, o.z, 0); o.lid = put('lid', o.x + .16, o.y + .012, o.z + .06, o.id); } else if (o.type === 'drop') o.slot = put('drop', o.x, o.y, o.z, o.yaw); else if (o.type === 'job') { if (o.model) o.slot = put(o.model, o.x, o.y, o.z, o.yaw); } else if (this.piles[o.type]) put(o.type, o.x, o.y, o.z, o.yaw);
    }
    for (const k in this.piles) for (const m of this.piles[k]) { m.count = Math.min(m.instanceMatrix.count, (n[k] ?? -1) + 1); m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; }
  }
  /** Taken: it is not there any more. */
  hide(k, slot) { if (slot === undefined) return; const M = new THREE.Matrix4().makeScale(0, 0, 0); for (const m of this.piles[k]) { m.setMatrixAt(slot, M); m.instanceMatrix.needsUpdate = true; } }
  gone(o) { if (o.type === 'drop') this.hide('drop', o.slot); else if (o.type === 'job' && o.model === 'case') this.hide('case', o.slot); o.taken = true; }
  /** White steam that nobody sees through, for `sec` seconds. size: metres. */
  cloud(x, z, t, sec, size = 4.6) { this.clouds.push({ x, z, y: groundY(x, z), t, sec, size, seed: Math.floor((x * 7 + z * 13) * 10) }); if (this.clouds.length > 6) this.clouds.shift(); }
  /** How much of the line between two points is steam, 0 or 1. */
  veiled(ax, az, bx, bz, t) { for (const c of this.clouds) { const u = t - c.t; if (u < .7 || u > c.sec - 1) continue; if (segDist(c.x, c.z, [ax, az], [bx, bz]) < c.size * .72) return true; } return false; }

  update(t) {
    const M = this._m ||= new THREE.Matrix4(), P = this.puffs; let n = 0;
    for (let i = this.clouds.length - 1; i >= 0; i--) {
      const c = this.clouds[i], u = t - c.t; if (u > c.sec || u < -1) { this.clouds.splice(i, 1); continue; } const N = this.ctx.low ? 20 : 34, r = rng(c.seed + 1), all = Math.min(1, u / 1.6), out = Math.min(1, (c.sec - u) / 2.2);
      for (let k = 0; k < N && n < P.instanceMatrix.count; k++) { const a = r() * TAU, d = Math.sqrt(r()) * c.size * (.35 + .65 * all), h = r(), s0 = .55 + r() * .85, w = r() * 9, born = r() * .8; const g = Math.max(0, Math.min(1, (u - born) / 1.1)) * out, s = s0 * g * (1 + .08 * Math.sin(t * 1.3 + w)); if (s < .02) continue; M.makeScale(s, s * .86, s).setPosition(c.x + Math.cos(a + t * .05) * d, c.y + .3 + h * h * 2.7 * all + Math.sin(t * .7 + w) * .08, c.z + Math.sin(a + t * .05) * d); P.setMatrixAt(n++, M); }
    }
    P.count = n; P.visible = n > 0; if (n) P.instanceMatrix.needsUpdate = true;
    for (const o of this.list) if (o.type === 'hole' && o.openAt !== undefined) { const u = t - o.openAt, k = u < 0 || u > 1.7 ? 0 : Math.min(1, u * 5, (1.7 - u) * 4); M.makeRotationY(o.id + k * .8).setPosition(o.x + .16 + k * .52, o.y + .012 + Math.sin(k * PI) * .05, o.z + .06 + k * .16); for (const m of this.piles.lid) { m.setMatrixAt(o.lid, M); m.instanceMatrix.needsUpdate = true; } if (u > 1.7) o.openAt = undefined; }
  }
  clear() {
    this.things?.clear(); this.group.visible = false; if (this.solids.size) { for (const L of this.ctx.collide.cells.values()) for (let i = L.length - 1; i >= 0; i--) if (this.solids.has(L[i])) L.splice(i, 1); this.solids.clear(); walkGrid(this.ctx.collide).reset(); } this.list = []; this.jobs = []; this.outs = []; this.actors = []; this.clouds.length = 0; this.puffs.count = 0;
  }
}
