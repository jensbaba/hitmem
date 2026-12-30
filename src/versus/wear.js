// WHAT THE MAN WITH THE TABLE SELLS, and what a player has bought. Hats and things for the face are real models on the head of whoever wears them, passers-by
// included; the finish of the pistol is seen by everybody, gloves are for your own eyes. What you own stays in this browser.
import * as THREE from 'three';
import { PAL } from '../style.js';
import { Builder, mix, ring } from '../kit.js';
import { LOOKS } from '../game/looks.js';
import { PEOPLE } from '../people.js';

const PI = Math.PI, TAU = PI * 2;
// Everything below is modelled round the joint of the head: the eyes are at y .116, the top of a bald skull at .23, the nose points to +z.
const oval = (y, rx, rz, z = .028, n = 24) => ring({ y, rx, rz, z, n });
const dome = (b, y0, rx, rz, h, rows = 6, z = .028, flat = 1) => { const L = []; for (let i = 0; i <= rows; i++) { const a = i / rows * PI / 2, c = Math.max(.02, Math.cos(a) ** flat); L.push(oval(y0 + Math.sin(a) * h, rx * c, rz * c, z)); } b.loft(L, { capStart: false }); };

export const HATS = [
  { key: 'none', name: 'No hat', price: 0 },
  { key: 'cap', name: 'Cap', price: 20, make: (b) => {
    b.paint(PAL.red); dome(b, .150, .112, .124, .118, 6, .026, .72); b.paint(PAL.red, { k: .82 }); b.loft([oval(.142, .114, .126, .026), oval(.158, .1145, .1265, .026)], { capStart: false, capEnd: false });
    b.paint(PAL.navy); const P = []; for (let i = 0; i <= 12; i++) { const a = -1.15 + i / 12 * 2.3; P.push([Math.sin(a) * .112, .150, .026 + Math.cos(a) * .124]); } const Q = P.map(([x, , z], i) => { const a = -1 + i / 6; return [x * .92, .138 - .014 * a * a, z + .072 * Math.sqrt(Math.max(0, 1 - a * a * .82))]; });
    b.loft([P, Q, Q.map(([x, y, z]) => [x, y - .007, z]), P.map(([x, y, z]) => [x, y - .010, z])], { closed: false, capStart: false, capEnd: false }); b.paint(PAL.navy).ball({ r: .010, y: .268, z: .026, sy: .5, seg: 8, rows: 4 }); b.paint(PAL.cream).at({ y: .205, z: .137, rx: -.42 }, () => { b.box({ w: .040, h: .012, d: .004, y: -.006 }); b.box({ w: .012, h: .040, d: .004, y: -.020 }); });
  } },
  { key: 'crown', name: 'Foam crown', price: 25, make: (b) => { // seven spikes of green foam, as every ferry back from the statue is full of
    const g = mix(PAL.copper, PAL.cream, .22); b.paint(g); b.loft([oval(.150, .112, .126, .026), oval(.150, .124, .138, .026), oval(.202, .128, .142, .024), oval(.202, .114, .128, .024)], { capStart: false, capEnd: false }); b.paint(mix(PAL.copper, PAL.bottle, .3)); b.loft([oval(.170, .1275, .1415, .025), oval(.182, .1285, .1425, .025)], { capStart: false, capEnd: false });
    for (let i = 0; i < 7; i++) { const a = (i - 3) * .40, s = Math.sin(a), c = Math.cos(a); b.paint(g, { k: i % 2 ? 1.05 : .94 }); b.at({ x: s * .118, y: .192, z: .024 + c * .132, ry: a, rx: .72 - .1 * Math.abs(i - 3) }, () => b.loft([[0, .017, .009], [.05, .012, .008], [.125, .0015, .0015]].map(([y, rx, rz]) => ring({ y, rx, rz, n: 8 })))); }
  } },
  { key: 'cowboy', name: 'Cowboy hat', price: 30, make: (b) => {
    const c = mix(PAL.camel, PAL.umber, .18); b.paint(c); b.loft([oval(.150, .108, .124), oval(.225, .102, .118), oval(.285, .086, .102), oval(.297, .058, .076), oval(.278, .012, .060)].map((r, i) => r.map(([x, y, z]) => [x, y - (i > 1 ? .020 * Math.cos(x / .05) * (i - 1) * .4 : 0), z])), { capStart: false });
    b.loft([.108, .150, .196, .205, .196, .150, .108].map((r, i) => ring({ y: 0, rx: r, rz: r * 1.12 + .006, z: .028, n: 32 }).map(([x, , z]) => { const s = x / .2, f = (z - .028) / .22; return [x, .158 + .052 * s * s * Math.sign(1) - .030 * f * f - (i > 3 ? .006 : 0), z]; })), { capStart: false, capEnd: false }); b.paint(PAL.umber, { k: .7 }); b.loft([oval(.158, .1115, .1275), oval(.182, .1085, .1245)], { capStart: false, capEnd: false });
  } },
  { key: 'bowler', name: 'Bowler', price: 30, make: (b) => {
    b.paint(PAL.ink, { gloss: .12, k: 1.3 }); dome(b, .155, .110, .124, .125, 7, .028, .55); b.loft([.108, .140, .152, .150, .108].map((r, i) => ring({ y: 0, rx: r, rz: r * 1.10 + .004, z: .028, n: 28 }).map(([x, , z]) => [x, .156 + (i > 0 && i < 4 ? .018 * Math.abs(x / .15) ** 2 : 0) - (i > 2 ? .006 : 0), z])), { capStart: false, capEnd: false }); b.paint(PAL.oxblood); b.loft([oval(.158, .1125, .1265), oval(.180, .1115, .1255)], { capStart: false, capEnd: false });
  } },
  { key: 'muffs', name: 'Earmuffs', price: 15, over: true, make: (b) => {
    b.paint(PAL.steel, { gloss: .3 }); const L = []; for (let i = 0; i <= 14; i++) { const a = -.02 + i / 14 * (PI + .04); L.push([Math.cos(a) * .118, .115 + Math.sin(a) * .148, .018]); } b.tube(L, .006, 6); b.paint(mix(PAL.red, PAL.cream, .35)); for (const s of [-1, 1]) b.ball({ r: .040, x: s * .117, y: .108, z: .018, sx: .62, seg: 14, rows: 9 });
  } },
  { key: 'bucket', name: 'Bucket hat', price: 20, make: (b) => { const c = mix(PAL.copper, PAL.bottle, .35); b.paint(c); b.loft([[.196, .084, .098], [.250, .080, .094], [.258, .070, .084]].reduce((L, [y, rx, rz]) => [...L, oval(y, rx + .022, rz + .022)], [oval(.118, .152, .166), oval(.156, .116, .130)]), { capStart: false }); b.paint(c, { k: .78 }); b.loft([oval(.114, .150, .164), oval(.118, .1525, .1665)], { capStart: false, capEnd: false }); } },
  { key: 'party', name: 'Party hat', price: 15, over: true, make: (b) => {
    b.at({ y: .205, z: .012, rx: -.14 }, () => { b.loft([[0, .066], [.070, .044], [.140, .020], [.200, .002]].map(([y, r]) => ring({ y, rx: r, n: 20 })), { capStart: false, colorAt: (i, j) => ((j + i * 2) % 5 < 2 ? PAL.cab : mix(PAL.denim, PAL.glassBlue, .5)) }); b.paint(PAL.red); b.ball({ r: .018, y: .202, seg: 10, rows: 6 }); });
  } },
  { key: 'taxi', name: 'Cab hat', price: 45, over: true, make: (b) => { // a foam cab that thinks it is a hat
    b.at({ y: .215, z: .020 }, () => {
      b.paint(PAL.cab); b.box({ w: .150, h: .052, d: .300, y: .012, ch: .016 }); b.loft([[.062, .068, .105, .002], [.108, .056, .072, -.004]].map(([y, rx, rz, z]) => ring({ y, rx, rz, z, n: 16, pow: 5 }))); b.paint(PAL.ink, { gloss: .4 }); b.loft([[.068, .0672, .1035, .0015], [.098, .0595, .0805, -.003]].map(([y, rx, rz, z]) => ring({ y, rx: rx + .0012, rz: rz + .0012, z, n: 16, pow: 5 })), { capStart: false, capEnd: false });
      b.paint(PAL.cream, { glow: .5 }); b.box({ w: .040, h: .016, d: .014, y: .108, z: -.004, ch: .003 }); for (const x of [-1, 1]) { b.box({ w: .022, h: .012, d: .006, x: x * .052, y: .034, z: .150, ch: .002 }); b.paint(PAL.ink); for (const z of [-.092, .092]) b.at({ x: x * .074, y: .014, z, rz: PI / 2 }, () => b.cyl({ r: .026, h: .016, y: -.008, seg: 14, ch: .003 })); for (let i = 0; i < 9; i++) { b.paint(i % 2 ? PAL.ink : PAL.cream); b.box({ w: .002, h: .010, d: .020, x: x * .0752, y: .040, z: -.080 + i * .020 }); } b.paint(PAL.cream, { glow: .5 }); }
    });
  } },
];
export const FACES = [
  { key: 'none', name: 'Nothing', price: 0 },
  { key: 'shades', name: 'Sunglasses', price: 15, make: (b) => shades(b, PAL.ink, PAL.ink, .021, .017) },
  { key: 'round', name: 'Round glasses', price: 15, make: (b) => shades(b, PAL.ochre, mix(PAL.red, PAL.ink, .35), .0185, .0185) },
  { key: 'tache', name: 'Moustache', price: 20, make: (b) => { b.paint(mix(PAL.umber, PAL.ink, .4)); for (const s of [-1, 1]) b.tube([[0, .060, .137], [s * .016, .062, .134], [s * .034, .055, .122], [s * .049, .062, .108], [s * .055, .074, .103]], (t) => .0098 * (1 - t) ** .7 + .0012, 7); } },
  { key: 'nose', name: 'Red nose', price: 10, make: (b) => { b.paint(PAL.red, { gloss: .35 }); b.ball({ r: .0225, y: .083, z: .146, seg: 14, rows: 9 }); } },
];
function shades(b, frame, glass, rx, ry) {
  for (const s of [-1, 1]) {
    const n = 14, L = (k, z) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [s * .032 + Math.cos(a) * rx * k, .118 + Math.sin(a) * ry * k, z - Math.abs(s * .032 + Math.cos(a) * rx * k) ** 2 * 4.2]; });
    b.paint(glass, { gloss: .8 }); b.loft([L(1.06, .131), L(.90, .1345)], { capStart: false }); b.paint(frame, { gloss: .4 }); b.tube([...L(1.1, .131), L(1.1, .131)[0], L(1.1, .131)[1]], .0021, 5, { capStart: false, capEnd: false }); b.tube([[s * (.032 + rx * 1.08), .122, .118], [s * .086, .122, .080], [s * .092, .120, .020]], .0022, 5);
  }
  b.tube([[-.0125, .121, .1295], [0, .125, .1325], [.0125, .121, .1295]], .0022, 5);
}
export const GLOVES = [{ key: 'brown', name: 'Brown gloves', price: 0, c: null }, { key: 'ink', name: 'Black gloves', price: 15, c: PAL.ink }, { key: 'red', name: 'Red gloves', price: 25, c: PAL.red }, { key: 'white', name: 'White gloves', price: 25, c: PAL.bone }, { key: 'cab', name: 'Yellow gloves', price: 30, c: PAL.cab }, { key: 'green', name: 'Green gloves', price: 30, c: PAL.copper }];
export const GUNS = [{ key: 'black', name: 'Black pistol', price: 0, c: null }, { key: 'steel', name: 'Steel pistol', price: 30, c: PAL.steel }, { key: 'gold', name: 'Gold pistol', price: 60, c: PAL.ochre }, { key: 'red', name: 'Red pistol', price: 40, c: PAL.red }, { key: 'white', name: 'White pistol', price: 40, c: PAL.bone }];
export const RACKS = { hat: HATS, face: FACES, glove: GLOVES, gun: GUNS };

// ───────────────────────── who can wear what ─────────────────────────
export const KINDS = () => (KINDS.L ||= Object.keys(LOOKS).filter((k) => PEOPLE[k] && !LOOKS[k].rare && !LOOKS[k].cane && !PEOPLE[k].cane && !PEOPLE[k].rare));
/** Something of their own on the head already: a hat has no room there. */
export const own = (kind) => !!LOOKS[kind]?.look?.hat;
export const fits = (kind, hat) => !hat || !own(kind);
const BIG = { cloud: 1.27, locs: 1.12, long: 1.08, bob: 1.08, rows: 1.06, high: 1.03 };
const size = new Map();
/** How the model has to be stretched for this head. */
export function sizeOf(kind) { let s = size.get(kind); if (!s) { const w = kind.startsWith('woman') ? .90 : 1, h = BIG[LOOKS[kind]?.look?.hairStyle] || 1; size.set(kind, s = { hat: [w * h, w * (h > 1.2 ? 1.12 : 1), w * h], face: [w, w, w * .985], up: LOOKS[kind]?.look?.hairStyle === 'topknot' ? .018 : 0 }); } return s; }

// ───────────────────────── drawing them ─────────────────────────
const _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
export const model = (item) => { const b = new Builder(); item.make(b); return b.geometry(); };
export class Wardrobe {
  constructor(world, mat, cap) { this.cap = cap; const make = (L) => L.map((it) => { if (!it.make) return null; const m = new THREE.InstancedMesh(model(it), mat, cap); m.name = 'worn-' + it.key; m.frustumCulled = false; m.count = 0; m.visible = false; m.castShadow = false; m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); world.add(m); return m; }); this.hats = make(HATS); this.faces = make(FACES); }
  begin() { for (const L of [this.hats, this.faces]) for (const m of L) if (m) m.count = 0; }
  put(mesh, M) { if (mesh && mesh.count < this.cap) M.toArray(mesh.instanceMatrix.array, mesh.count++ * 16); }
  /** w: whoever the crowd has just drawn. */
  on(crowd, w, hat, face) {
    if (!hat && !face || !crowd.bone(w, 'head', _m)) return; const S = sizeOf(w.person);
    if (hat && fits(w.person, hat)) { _n.compose(_p.set(0, S.up, 0), _q, _s.fromArray(S.hat)).premultiply(_m); this.put(this.hats[hat], _n); } if (face) { _n.compose(_p.set(0, 0, 0), _q, _s.fromArray(S.face)).premultiply(_m); this.put(this.faces[face], _n); }
  }
  end() { for (const L of [this.hats, this.faces]) for (const m of L) if (m) { m.visible = m.count > 0; if (m.count) m.instanceMatrix.needsUpdate = true; } }
}

// ───────────────────────── what is yours ─────────────────────────
const SHELF = 'times-square', whole = (v, top) => (Number.isInteger(v) && v >= 0 && v < top ? v : 0);
class Closet {
  constructor() {
    let o = {}; try { o = JSON.parse(localStorage.getItem(SHELF)) || {}; } catch { /* a private window starts with empty pockets */ } const K = KINDS();
    this.cash = whole(o.cash, 1e6); if (!('cash' in o)) this.cash = 60; this.have = new Set(Array.isArray(o.have) ? o.have.filter((s) => typeof s === 'string').slice(0, 99) : []); this.look = K.includes(o.look) ? o.look : K[Math.floor(Math.random() * K.length)]; this.hat = whole(o.hat, HATS.length); this.face = whole(o.face, FACES.length); this.glove = whole(o.glove, GLOVES.length); this.gun = whole(o.gun, GUNS.length); this.name = typeof o.name === 'string' ? o.name.replace(/[^A-Z0-9 ]/g, '').slice(0, 10) : ''; this.wish = whole(o.wish, 3);
    for (const k of Object.keys(RACKS)) if (!this.owns(k, this[k])) this[k] = 0;
  }
  owns(rack, i) { const it = RACKS[rack][i]; return !!it && (!it.price || this.have.has(rack + ':' + it.key)); }
  /** Pays from the pocket given (a round's cash or the savings). */
  gain(rack, i) { this.have.add(rack + ':' + RACKS[rack][i].key); this.save(); }
  /** Money for clothes, wherever it was earned. */
  earn(n) { this.cash = Math.min(999, this.cash + n); this.save(); }
  save() { try { localStorage.setItem(SHELF, JSON.stringify({ cash: this.cash, have: [...this.have], look: this.look, hat: this.hat, face: this.face, glove: this.glove, gun: this.gun, name: this.name, wish: this.wish })); } catch { /* nothing is kept, the round goes on */ } }
}
let closet = null; export const mine = () => (closet ||= new Closet());
