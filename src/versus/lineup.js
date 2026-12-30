// THE LINE-UP. Whoever is in the party stands before the red steps, the way they will walk about in the street. Here you choose what you wear and which side
// you would like, and here everybody comes back to when a round is over. Also the place where friends wait for each other before they hunt together.

import * as THREE from 'three';
import { groundY } from '../layout.js';
import { lost } from '../game/pause.js';
import { HIT, RUN } from './rules.js';
import { KINDS, RACKS, fits, mine, own as ownHat } from './wear.js';
import { make, mark, say } from './board.js';
import { icon } from '../icons.js';

const $ = (id) => document.getElementById(id), clock = () => performance.now() / 1000 - lost.here, AT = [-24.6, -122.7], GAP = 1.12, EYE = [-25.6, 1.6, -117.5]; // to the left of the tables
const ROWS = [['look', 'Person'], ['hat', 'Hat'], ['face', 'Face'], ['glove', 'Gloves'], ['gun', 'Pistol']];
const M = new THREE.Matrix4(), touch = matchMedia('(pointer: coarse)').matches;

export class Lineup {
  constructor(play) {
    this.play = play; this.on = false; this.against = false; this.list = []; this.k = 0; this.near = 0; this.over = false; this.row = -1; this.close1 = 0; this.eye = { x: EYE[0], y: EYE[1], z: EYE[2] }; this.ready = false; this.try = {}; this.stages = Array.from({ length: 4 }, (_, i) => ({ x: 0, y: 0, z: 0, yaw: 0, i, eye: this.eye, act: -9, clip: null }));
    this.box = $('line'); this.e = {}; for (const id of ['lineMode', 'lineCode', 'lineCopy', 'lineSides', 'lineRacks', 'lineCash', 'lineName', 'lineGo', 'lineWord', 'lineTags']) this.e[id] = $(id);
    this.e.lineCopy.addEventListener('click', () => this.copy()); this.e.lineGo.addEventListener('click', () => this.go());
    this.sides = [[RUN, 'Run'], [0, 'Any side'], [HIT, 'Hunt']].map(([v, s]) => { const b = make('button', '', s); b.type = 'button'; b.addEventListener('click', () => { mine().wish = v; mine().save(); this.play.sound.thing('coin'); this.changed(); }); this.e.lineSides.append(b); return [v, b]; });
    this.rows = ROWS.map(([key, name], i) => { const r = make('div', 'rack'), n = make('span'), w = icon(key), a = make('button', 'prev'), v = make('b'), p = make('button', 'buy'), z = make('button', 'next'); for (const b of [a, p, z]) b.type = 'button'; a.setAttribute('aria-label', `${name}: previous`); z.setAttribute('aria-label', `${name}: next`); n.append(w, name); r.append(n, a, v, z, p); this.leaf(a, key, -1); this.leaf(z, key, 1); p.addEventListener('click', () => { this.at(i); this.buy(key); }); r.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this.at(i); }); r.addEventListener('pointerdown', () => this.at(i)); this.e.lineRacks.append(r); return { key, r, v, p, a, z }; });
    // The camera comes closer once, and stays there until you have been away from the racks for a moment.
    this.e.lineRacks.addEventListener('pointerenter', (e) => { this.over = e.pointerType === 'mouse'; }); this.e.lineRacks.addEventListener('pointerleave', () => { this.over = false; this.near = clock(); });
    addEventListener('keydown', (e) => this.key(e));
    this.e.lineName.addEventListener('input', () => { const n = this.e.lineName, s = n.value.toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 10); if (n.value !== s) n.value = s; mine().name = s.trim(); mine().save(); }); this.e.lineName.addEventListener('keydown', (e) => { if (e.code === 'Enter') { e.preventDefault(); this.e.lineName.blur(); } });
    this.tags = Array.from({ length: 4 }, () => { const e = make('div', 'who'), b = make('b'), i = make('i'); e.append(b, i); this.e.lineTags.append(e); return { e, b, i, on: false, x: 0, y: 0 }; });
  }
  open(against) { const C = mine(); this.on = true; this.against = against; this.ready = false; this.try = { look: KINDS().indexOf(C.look), hat: C.hat, face: C.face, glove: C.glove, gun: C.gun }; mark(this.box, 'on', true); mark(this.box, 'against', against); mark(document.body, 'lining', true); this.box.inert = false; say(this.e.lineMode, against ? 'Against' : 'Together'); this.e.lineName.value = C.name; this.k = 0; this.close1 = 0; this.near = -99; this.over = false; this.row = -1; this.paint(); this.play.dressHands?.(); this.play.player.free = true; if (document.pointerLockElement) { this.play.player.letGo = performance.now(); document.exitPointerLock(); } }
  shut() { if (!this.on) return; this.on = false; mark(document.body, 'lining', false); mark(this.box, 'on', false); this.box.inert = true; this.box.contains(document.activeElement) && document.activeElement.blur(); this.play.player.free = false; for (const T of this.tags) this.off(T); this.let(); this.play.dressHands?.(); }
  off(T) { if (T.on) { T.on = false; T.e.style.display = 'none'; } }

  // ───────────── clothes ─────────────
  /** The rack you are busy with. */
  at(i) { this.near = clock(); if (this.row === i) return; this.row = i; this.rows.forEach(({ r }, k) => mark(r, 'lit', k === i)); }
  /** An arrow: once for a press, on and on while it is held down. */
  leaf(b, key, d) {
    b.addEventListener('pointerdown', (e) => { if (e.button) return; this.let(); this.turn(key, d); const go = () => { this.turn(key, d); this.held = setTimeout(go, 130); }; this.held = setTimeout(go, 420); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(k, () => this.let()); b.addEventListener('click', (e) => { if (!e.detail) { this.at(ROWS.findIndex((r) => r[0] === key)); this.turn(key, d); } }); // a click without a pointer comes from the keyboard
  }
  let() { clearTimeout(this.held); }
  key(e) {
    if (!this.on || e.ctrlKey || e.metaKey || e.altKey || document.body.classList.contains('paused') || document.activeElement === this.e.lineName) return; const n = this.rows.length, y = /^(ArrowDown|KeyS)$/.test(e.code) ? 1 : /^(ArrowUp|KeyW)$/.test(e.code) ? -1 : 0, x = /^(ArrowRight|KeyD)$/.test(e.code) ? 1 : /^(ArrowLeft|KeyA)$/.test(e.code) ? -1 : 0;
    if (y) { e.preventDefault(); this.at(this.row < 0 ? (y > 0 ? 0 : n - 1) : (this.row + y + n) % n); } else if (x && this.row >= 0) { e.preventDefault(); this.near = clock(); this.turn(this.rows[this.row].key, x); } else if (e.code === 'KeyE' && this.row >= 0 && !e.repeat) { this.near = clock(); this.buy(this.rows[this.row].key); }
  }
  /** Gloves and pistol are looked at in your own hands. */
  get hands() { return this.close1 > .5 && this.row >= 0 && /glove|gun/.test(this.rows[this.row].key); }
  /** What you have on now: a thing on trial counts for the eye only. */
  get worn() { const T = this.try; return [T.look, fits(KINDS()[T.look], T.hat) ? T.hat : 0, T.face, T.glove, T.gun]; }
  get kept() { const C = mine(); return [Math.max(0, KINDS().indexOf(C.look)), fits(C.look, C.hat) ? C.hat : 0, C.face, C.glove, C.gun]; }
  turn(key, d) {
    const C = mine(), T = this.try, n = key === 'look' ? KINDS().length : RACKS[key].length; if (key === 'hat' && ownHat(KINDS()[T.look])) { this.play.sound.thing('no'); return; } this.near = clock(); this.play.sound.thing(key === 'gun' ? 'thud' : 'cloth'); T[key] = (T[key] + d + n) % n; if (key === 'look') C.look = KINDS()[T.look]; else if (C.owns(key, T[key])) C[key] = T[key]; C.save(); if (!/glove|gun/.test(key) && clock() - (this.acted || 0) > 2.5) { this.acted = clock(); this.act(['checkBag', 'look2'][n % 2]); } this.changed();
  }
  buy(key) { const C = mine(), T = this.try, it = RACKS[key]?.[T[key]]; if (!it || C.owns(key, T[key])) return; if (C.cash < it.price) { this.play.sound.thing('no'); this.short = it.price - C.cash; this.paint(); const E = this.e.lineCash; E.classList.remove('shake'); void E.offsetWidth; E.classList.add('shake'); clearTimeout(this.again1); this.again1 = setTimeout(() => { this.short = 0; this.paint(); }, 1600); return; } C.cash -= it.price; C[key] = T[key]; C.gain(key, T[key]); this.play.sound.thing('cash'); this.act('laugh'); this.changed(); }
  changed() { this.unready(); this.paint(); this.play.dressHands?.(); }
  unready() { if (this.ready) { this.ready = false; this.paint(); } }
  act(clip) { const S = this.stages.find((s) => s.mine); if (S) { S.clip = clip; S.act = clock(); } }
  paint() {
    const C = mine(), T = this.try, K = KINDS(); for (const { key, v, p, a, z } of this.rows) { if (key === 'look') { say(v, `${T.look + 1} of ${K.length}`); p.hidden = true; continue; } if (key === 'hat') { const q = ownHat(K[T.look]); a.disabled = z.disabled = q; if (q) { say(v, 'Own hat'); p.hidden = true; continue; } } const it = RACKS[key][T[key]], own = C.owns(key, T[key]); say(v, it.name.replace(/ (gloves|pistol)$/, '')); p.hidden = own; if (!own) say(p, `Buy $${it.price}`); mark(p, 'poor', C.cash < it.price); }
    say(this.e.lineCash, this.short ? `$${this.short} short` : `$${C.cash}`); for (const [v, b] of this.sides) { mark(b, 'lit', C.wish === v); b.setAttribute('aria-pressed', String(C.wish === v)); } mark(this.e.lineGo, 'lit', this.ready); say(this.e.lineGo, this.against ? (this.ready ? 'Ready' : 'Ready?') : 'Start');
  }
  go() { if (!this.on) return; const C = mine(), T = this.try; if (['hat', 'face', 'glove', 'gun'].some((k) => T[k] !== C[k])) { for (const k of ['hat', 'face', 'glove', 'gun']) T[k] = C[k]; this.paint(); this.play.dressHands?.(); } /* what was only tried on goes back */ if (!this.against) { this.play.act('press', true); return; } this.ready = !this.ready; this.play.sound.thing(this.ready ? 'ready' : 'no'); this.act(this.ready ? 'waveHi' : 'shrug'); this.paint(); }
  async copy() {
    const u = new URL(location.href); u.hash = ''; u.search = ''; if (new URLSearchParams(location.search).has('broker')) u.searchParams.set('broker', new URLSearchParams(location.search).get('broker')); u.searchParams.set(this.against ? 'against' : 'together', this.play.code); let ok = false; try { if (touch && navigator.share) { await navigator.share({ url: u.href }); ok = true; } else { await navigator.clipboard.writeText(u.href); ok = true; } } catch { /* below */ }
    if (!ok) { const a = make('textarea'); a.value = u.href; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch { /* then by hand */ } a.remove(); } say(this.e.lineCopy, ok ? 'Copied' : 'Copy the code'); clearTimeout(this.again); this.again = setTimeout(() => say(this.e.lineCopy, 'Copy link'), 1800);
  }

  // ───────────── the row ─────────────
  /** list: [{ body, id, name, side, ready, mine }], longest here first. */
  place(list) {
    this.list = list; const n = list.length, y = groundY(AT[0], AT[1]); list.forEach((p, i) => { const S = this.stages[i], q = i - (n - 1) / 2; S.x = AT[0] + q * GAP; S.z = AT[1] + Math.abs(q) * .16; S.y = y; S.yaw = Math.atan2(EYE[0] + .9 - S.x, EYE[2] - S.z) * .8; S.mine = p.mine; p.body.stage = S; });
  }
  /** Passers-by who would stand in the picture. Asked of their script, for they are not drawn while they are in it. */
  gone(walkers, t) {
    const G = this.G ||= new Set(), o = this.o ||= {}; if (Math.abs(t - (this.goneAt ?? -9)) < .4) return G; this.goneAt = t; G.clear(); for (const w of walkers) { o.hide = false; o.x = o.z = 0; w.at(t, o, null); if (!o.hide && o.x > -31.5 && o.x < -17 && o.z > -126.4 && o.z < -115) G.add(w); } return G;
  }
  camera(C, dt, show = false) {
    const e = 1 - Math.exp(-dt * 3.2), wide = innerWidth / innerHeight, tall = wide < 1; this.k = Math.min(1, this.k + dt * .7); this.close1 += (((this.over || clock() - this.near < 3) && !show ? 1 : 0) - this.close1) * e; const S = this.stages.find((s) => s.mine && this.list.some((p) => p.body.stage === s)), f = S ? this.close1 : 0, n = Math.max(1, this.list.length), t = clock();
    const far = tall ? 3.4 : show ? .9 + Math.max(0, n - 2) * .5 : Math.max(0, n - 2) * .5, side = show ? (tall ? 0 : -1.75) : tall ? 0 : -1.3 - Math.max(0, n - 2) * .12, fx = AT[0] + side, close = tall ? 4.6 : 2.9, x = EYE[0] + (tall ? -2 : .7) + Math.sin(t * .21) * .06, z = EYE[2] + far, up = tall && !show ? -2.6 : 0; C.position.set(x + ((S ? S.x : x) - x) * f * (tall ? 1 : .75), EYE[1] + Math.sin(t * .27) * .02 + f * .02, z + ((S ? S.z + close : z) - z) * f); C.lookAt(fx + ((S ? S.x - (tall ? 0 : .55) : fx) - fx) * f, 1.12 + up * (1 - f * .6) + f * (tall ? .06 : .22), AT[1]); /* upright the racks take the lower half, so whoever stands there moves up */ const fov = tall ? 50 : 42; if (Math.abs(C.fov - fov) > .1) { C.fov = fov; C.updateProjectionMatrix(); } this.eye.x = C.position.x; this.eye.y = C.position.y; this.eye.z = C.position.z;
  }
  /** Names over the heads. */
  names(C, v, on = true) {
    this.tags.forEach((T, i) => { const p = this.list[i]; if (!p || !on || !p.mine && this.close1 > .12) { this.off(T); return; } const S = p.body.stage; if (!S) return; if (this.play.crowd?.bone(p.body, 'head', M)) v.setFromMatrixPosition(M); else v.set(S.x, S.y + 1.62, S.z); v.y += p.body.hat ? .48 : .4; v.project(C); const x = Math.round((v.x * .5 + .5) * innerWidth), y = Math.round((.5 - v.y * .5) * innerHeight); if (!T.on) { T.on = true; T.e.style.display = 'block'; } if (T.x !== x || T.y !== y) { T.x = x; T.y = y; T.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; } say(T.b, p.name); say(T.i, p.sub || ''); mark(T.e, 'ready', !!p.ready); mark(T.e, 'me', !!p.mine); });
  }
  /** code, how many are here, and what there is still to wait for. */
  words(code, n, word) { say(this.e.lineCode, code.toUpperCase()); say(this.e.lineWord, word || (n < 2 ? 'Friends open the link or type the code' : `${n} of 4 here`)); this.e.lineGo.disabled = this.against && n < 2; }
}
export const sideWord = (w) => (w === HIT ? 'Hunts' : w === RUN ? 'Runs' : 'Any side');
