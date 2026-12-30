// THE LINE-UP. Whoever is in the party stands before the red steps, the way they will walk about in the street. Here you choose what you wear and which side
// you would like, and here everybody comes back to when a round is over. Also the place where friends wait for each other before they hunt together.

import * as THREE from 'three';
import { groundY } from '../layout.js';
import { lost } from '../game/pause.js';
import { HIT, RUN } from './rules.js';
import { KINDS, RACKS, codeOf, fits, kindOf, mine, own as ownHat } from './wear.js';
import { PAGES, anybody, get, isOwn, kindFor, read, row, set, shows, spell } from './own.js';
import { make, mark, say } from './board.js';
import { icon } from '../icons.js';
import { LIGHTS, shine } from '../light.js';
import { PEOPLE } from '../people.js';

const $ = (id) => document.getElementById(id), clock = () => performance.now() / 1000 - lost.here, AT = [-24.6, -122.7], GAP = 1.12, EYE = [-25.6, 1.6, -117.5]; // to the left of the tables
const ROWS = [['look', 'Person'], ['hat', 'Hat'], ['face', 'Face'], ['glove', 'Gloves'], ['gun', 'Pistol'], ['light', 'Light']], AIM = { Body: [.62, 3.0], Face: [.915, 1.35], Hair: [.93, 1.6], Top: [.70, 2.1], Legs: [.30, 2.3] }; // per page: how high the camera looks, as a part of somebody's height, and from how far
const lerp = (a, b, k) => a + (b - a) * k, M = new THREE.Matrix4(), touch = matchMedia('(pointer: coarse)').matches;

export class Lineup {
  constructor(play) {
    this.play = play; this.on = false; this.against = false; this.list = []; this.k = 0; this.near = 0; this.over = false; this.row = -1; this.close1 = 0; this.eye = { x: EYE[0], y: EYE[1], z: EYE[2] }; this.ready = false; this.try = {}; this.page = 'Wear'; this.alone = false; this.spin = 0; this.design = null; this.aim = [1.34, 2.9]; this.tall = null; this.stages = Array.from({ length: 4 }, (_, i) => ({ x: 0, y: 0, z: 0, yaw: 0, i, eye: this.eye, act: -9, clip: null }));
    this.box = $('line'); this.e = {}; for (const id of ['lineMode', 'lineCode', 'lineCopy', 'lineSides', 'lineRacks', 'lineCash', 'lineName', 'lineGo', 'lineWord', 'lineTags', 'lineTabs']) this.e[id] = $(id);
    this.e.lineCopy.addEventListener('click', () => this.copy()); this.e.lineGo.addEventListener('click', () => this.go());
    this.sides = [[RUN, 'Run'], [0, 'Any side'], [HIT, 'Hunt']].map(([v, s]) => { const b = make('button', '', s); b.type = 'button'; b.addEventListener('click', () => { mine().wish = v; mine().save(); this.play.sound.thing('coin'); this.changed(); }); this.e.lineSides.append(b); return [v, b]; });
    this.sheets = { Wear: ROWS.map(([key, name], i) => this.rack(key, name, i)) }; for (const [page, keys] of PAGES) this.sheets[page] = keys.map((key, i) => this.rack(key, '', i, true)); this.rows = this.sheets.Wear;
    this.tabs = Object.keys(this.sheets).map((page) => { const b = make('button', '', page); b.type = 'button'; b.addEventListener('click', () => { this.play.sound.thing('cloth'); this.open1(page); }); this.e.lineTabs.append(b); return [page, b]; });
    { const b = make('button', 'mix'); b.type = 'button'; b.title = 'Somebody new'; b.setAttribute('aria-label', 'Somebody new'); b.append(icon('shuffle')); b.addEventListener('click', () => this.mix()); this.e.lineTabs.append(b); }
    // Drag beside the racks: you turn round.
    { let from = null; this.box.addEventListener('pointerdown', (e) => { if (e.target === this.box || e.target === this.e.lineTags) { from = [e.pointerId, e.clientX, this.spin]; this.box.setPointerCapture?.(e.pointerId); } }); this.box.addEventListener('pointermove', (e) => { if (from && from[0] === e.pointerId) { this.spin = from[2] + (e.clientX - from[1]) * .011; this.spun = clock(); if (this.near > 0) this.near = clock(); } }); for (const k of ['pointerup', 'pointercancel']) this.box.addEventListener(k, () => { from = null; }); }
    // The camera comes closer once, and stays there until you have been away from the racks for a moment.
    this.e.lineRacks.addEventListener('pointerenter', (e) => { this.over = e.pointerType === 'mouse'; }); this.e.lineRacks.addEventListener('pointerleave', () => { this.over = false; this.near = clock(); });
    addEventListener('keydown', (e) => this.key(e));
    this.e.lineName.addEventListener('input', () => { const n = this.e.lineName, s = n.value.toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 10); if (n.value !== s) n.value = s; mine().name = s.trim(); mine().save(); }); this.e.lineName.addEventListener('keydown', (e) => { if (e.code === 'Enter') { e.preventDefault(); this.e.lineName.blur(); } });
    this.tags = Array.from({ length: 4 }, () => { const e = make('div', 'who'), b = make('b'), i = make('i'); e.append(b, i); this.e.lineTags.append(e); return { e, b, i, on: false, x: 0, y: 0 }; });
  }
  /** One row: an arrow either way with a word between them, or a strip of colours. mine: part of somebody of your own (own.js). */
  rack(key, name, i, own = false) {
    const r = make('div', 'rack'), n = make('span'), o = { key, r, n, own }, about = (o) => this.at(i); r.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this.at(i); }); r.addEventListener('pointerdown', about); r.hidden = own; this.e.lineRacks.append(r); r.append(n);
    if (own && row(key, anybody(() => .1)).chips) { o.strip = make('div', 'strip'); mark(r, 'chips', true); r.append(o.strip); return o; }
    const a = make('button', 'prev'), v = make('b'), z = make('button', 'next'), p = make('button', 'buy'); for (const b of [a, p, z]) b.type = 'button'; Object.assign(o, { v, p, a, z }); if (own) { n.textContent = name; mark(r, 'wide', true); r.append(a, v, z); } else { n.append(icon(key), name); a.setAttribute('aria-label', `${name}: previous`); z.setAttribute('aria-label', `${name}: next`); r.append(a, v, z, p); p.addEventListener('click', () => { this.at(i); this.buy(key); }); }
    this.leaf(a, key, -1, i); this.leaf(z, key, 1, i); return o;
  }
  /** Another page of the wardrobe. Behind the first one is somebody of your own. */
  open1(page) { this.page = page; this.rows = this.sheets[page].filter((o) => o.key !== 'light' || this.alone); for (const L of Object.values(this.sheets)) for (const o of L) o.r.hidden = !this.rows.includes(o); /* the light of a party belongs to the round */ this.row = -1; this.at(0); if (page !== 'Wear' && !isOwn(this.try.look)) this.become(read(mine().own)); else this.paint(); }
  /** From now on you are this one. */
  become(d) { const C = mine(), T = this.try; this.design = d; C.own = T.look = spell(d); C.look = kindFor(C.own); C.save(); this.changed(); }
  mix() { this.near = clock(); this.play.sound.thing('cloth'); const d = this.design && isOwn(this.try.look) ? this.design : null; this.become(anybody(Math.random, d && this.page !== 'Wear' ? d : null)); this.nod(); }
  nod() { if (clock() - (this.acted || 0) > 2.5) { this.acted = clock(); this.act(Math.random() < .5 ? 'checkBag' : 'look2'); } }
  open(against, alone = false) { const C = mine(); this.on = true; this.against = against; this.alone = alone; if (alone && C.light) shine(C.light - 1); this.spin = 0; mark(this.box, 'alone', alone); this.design = read(C.own); this.ready = false; this.try = { look: codeOf(C.look), hat: C.hat, face: C.face, glove: C.glove, gun: C.gun }; mark(this.box, 'on', true); mark(this.box, 'against', against); mark(document.body, 'lining', true); this.box.inert = false; say(this.e.lineMode, alone ? 'Wardrobe' : against ? 'Against' : 'Together'); this.e.lineName.value = C.name; this.k = 0; this.close1 = 0; this.near = -99; this.over = false; this.row = -1; this.open1('Wear'); this.row = -1; this.near = -99; for (const o of this.rows) mark(o.r, 'lit', false); this.play.dressHands?.(); this.play.player.free = true; if (document.pointerLockElement) { this.play.player.letGo = performance.now(); document.exitPointerLock(); } }
  shut() { if (!this.on) return; this.on = false; mark(document.body, 'lining', false); mark(this.box, 'on', false); this.box.inert = true; this.box.contains(document.activeElement) && document.activeElement.blur(); this.play.player.free = false; for (const T of this.tags) this.off(T); this.let(); this.play.dressHands?.(); }
  off(T) { if (T.on) { T.on = false; T.e.style.display = 'none'; } }

  // ───────────── clothes ─────────────
  /** The rack you are busy with. */
  at(i) { this.near = clock(); if (this.row === i) return; this.row = i; this.rows.forEach(({ r }, k) => mark(r, 'lit', k === i)); }
  /** An arrow: once for a press, on and on while it is held down. */
  leaf(b, key, d, i) {
    b.addEventListener('pointerdown', (e) => { if (e.button) return; this.let(); this.turn(key, d); const go = () => { this.turn(key, d); this.held = setTimeout(go, 130); }; this.held = setTimeout(go, 420); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(k, () => this.let()); b.addEventListener('click', (e) => { if (!e.detail) { this.at(i); this.turn(key, d); } }); // a click without a pointer comes from the keyboard
  }
  let() { clearTimeout(this.held); }
  key(e) {
    if (!this.on || e.ctrlKey || e.metaKey || e.altKey || document.body.classList.contains('paused') || document.activeElement === this.e.lineName) return; const n = this.rows.length, y = /^(ArrowDown|KeyS)$/.test(e.code) ? 1 : /^(ArrowUp|KeyW)$/.test(e.code) ? -1 : 0, x = /^(ArrowRight|KeyD)$/.test(e.code) ? 1 : /^(ArrowLeft|KeyA)$/.test(e.code) ? -1 : 0;
    if (y) { e.preventDefault(); this.at(this.row < 0 ? (y > 0 ? 0 : n - 1) : (this.row + y + n) % n); } else if (x && this.row >= 0) { e.preventDefault(); this.near = clock(); this.turn(this.rows[this.row].key, x); } else if (e.code === 'KeyE' && this.row >= 0 && !e.repeat && this.page === 'Wear') { this.near = clock(); this.buy(this.rows[this.row].key); } else if (e.code === 'KeyR' && !e.repeat) this.mix(); else if (e.code === 'Tab' || e.code === 'KeyQ') { e.preventDefault(); const P = Object.keys(this.sheets), n = P.length; this.play.sound.thing('cloth'); this.open1(P[(P.indexOf(this.page) + (e.shiftKey ? n - 1 : 1)) % n]); }
  }
  /** Gloves and pistol are looked at in your own hands. */
  get hands() { return this.close1 > .5 && this.row >= 0 && /glove|gun/.test(this.rows[this.row].key); }
  /** What you have on now: a thing on trial counts for the eye only. */
  get worn() { const T = this.try; return [T.look, fits(kindOf(T.look), T.hat) ? T.hat : 0, T.face, T.glove, T.gun]; }
  get kept() { const C = mine(); return [codeOf(C.look), fits(C.look, C.hat) ? C.hat : 0, C.face, C.glove, C.gun]; }
  turn(key, d) {
    const C = mine(), T = this.try; this.near = clock(); if (this.page !== 'Wear') { const D = this.design; this.play.sound.thing('cloth'); this.become(set(D, key, get(D, key) + d)); if (!/Face|Hair/.test(this.page)) this.nod(); return; }
    if (key === 'light') { C.light = (C.light + d + LIGHTS.length + 1) % (LIGHTS.length + 1); if (C.light) shine(C.light - 1); C.save(); this.play.sound.thing('coin'); this.paint(); return; }
    if (key === 'hat' && ownHat(kindOf(T.look))) { this.play.sound.thing('no'); return; } this.play.sound.thing(key === 'gun' ? 'thud' : 'cloth'); if (key === 'look') { const K = KINDS(), n = K.length + 1, i = ((isOwn(T.look) ? 0 : T.look + 1) + d + n) % n; if (!i) { this.become(read(C.own)); return; } T.look = i - 1; C.look = K[T.look]; } else { const n = RACKS[key].length; T[key] = (T[key] + d + n) % n; if (C.owns(key, T[key])) C[key] = T[key]; }
    C.save(); if (!/glove|gun/.test(key)) this.nod(); this.changed();
  }
  buy(key) { const C = mine(), T = this.try, it = RACKS[key]?.[T[key]]; if (!it || C.owns(key, T[key])) return; if (C.cash < it.price) { this.play.sound.thing('no'); this.short = it.price - C.cash; this.paint(); const E = this.e.lineCash; E.classList.remove('shake'); void E.offsetWidth; E.classList.add('shake'); clearTimeout(this.again1); this.again1 = setTimeout(() => { this.short = 0; this.paint(); }, 1600); return; } C.cash -= it.price; C[key] = T[key]; C.gain(key, T[key]); this.play.sound.thing('cash'); this.act('laugh'); this.changed(); }
  changed() { this.unready(); this.paint(); this.play.dressHands?.(); }
  unready() { if (this.ready) { this.ready = false; this.paint(); } }
  act(clip) { const S = this.stages.find((s) => s.mine); if (S) { S.clip = clip; S.act = clock(); } }
  paint() {
    const C = mine(), T = this.try; for (const [page, b] of this.tabs) { mark(b, 'lit', page === this.page); b.setAttribute('aria-pressed', String(page === this.page)); } for (const o of this.rows) { const { key, v, p, a, z } = o; if (o.own) { this.fill(o); continue; } if (key === 'light') { say(v, C.light ? LIGHTS[C.light - 1].name : 'As it comes'); p.hidden = true; continue; } if (key === 'look') { say(v, isOwn(T.look) ? 'Your own' : `${T.look + 1} of ${KINDS().length}`); p.hidden = true; continue; } if (key === 'hat') { const q = ownHat(kindOf(T.look)); a.disabled = z.disabled = q; if (q) { say(v, 'Own hat'); p.hidden = true; continue; } } const it = RACKS[key][T[key]], own = C.owns(key, T[key]); say(v, it.name.replace(/ (gloves|pistol)$/, '')); p.hidden = own; if (!own) say(p, `Buy $${it.price}`); mark(p, 'poor', C.cash < it.price); }
    say(this.e.lineCash, this.short ? `$${this.short} short` : `$${C.cash}`); for (const [v, b] of this.sides) { mark(b, 'lit', C.wish === v); b.setAttribute('aria-pressed', String(C.wish === v)); } mark(this.e.lineGo, 'lit', this.ready); say(this.e.lineGo, this.against ? (this.ready ? 'Ready' : 'Ready?') : this.alone ? 'Play' : 'Start');
  }
  /** A row about somebody of your own. */
  fill(o) {
    const D = this.design, { name, list } = row(o.key, D), i = get(D, o.key), S = o.strip; say(o.n, name);
    if (S) { mark(o.r, 'idle', !shows(D, o.key)); if (o.list !== list) { o.list = list; S.replaceChildren(...list.map(([w, c], k) => { const b = make('button', c == null ? 'none' : ''); b.type = 'button'; b.title = w; b.setAttribute('aria-label', `${name}: ${w}`); if (c != null) b.style.background = '#' + c.toString(16).padStart(6, '0'); b.addEventListener('click', () => { this.near = clock(); if (get(this.design, o.key) !== k) { this.play.sound.thing('cloth'); this.become(set(this.design, o.key, k)); } }); return b; })); } [...S.children].forEach((b, k) => { mark(b, 'lit', k === i); b.setAttribute('aria-pressed', String(k === i)); }); const b = S.children[i], x = b.offsetLeft - S.offsetLeft; if (x < S.scrollLeft || x + b.offsetWidth > S.scrollLeft + S.clientWidth) S.scrollLeft = x - S.clientWidth / 2 + 14; return; }
    say(o.v, list[i][0]); o.a.setAttribute('aria-label', `${name}: previous`); o.z.setAttribute('aria-label', `${name}: next`);
  }
  go() { if (!this.on) return; const C = mine(), T = this.try; if (['hat', 'face', 'glove', 'gun'].some((k) => T[k] !== C[k])) { for (const k of ['hat', 'face', 'glove', 'gun']) T[k] = C[k]; this.paint(); this.play.dressHands?.(); } /* what was only tried on goes back */ if (!this.against) { this.play.act('press', true); return; } this.ready = !this.ready; this.play.sound.thing(this.ready ? 'ready' : 'no'); this.act(this.ready ? 'waveHi' : 'shrug'); this.paint(); }
  async copy() {
    const u = new URL(location.href); u.hash = ''; u.search = ''; if (new URLSearchParams(location.search).has('broker')) u.searchParams.set('broker', new URLSearchParams(location.search).get('broker')); u.searchParams.set(this.against ? 'against' : 'together', this.play.code); let ok = false; try { if (touch && navigator.share) { await navigator.share({ url: u.href }); ok = true; } else { await navigator.clipboard.writeText(u.href); ok = true; } } catch { /* below */ }
    if (!ok) { const a = make('textarea'); a.value = u.href; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch { /* then by hand */ } a.remove(); } say(this.e.lineCopy, ok ? 'Copied' : 'Copy the code'); clearTimeout(this.again); this.again = setTimeout(() => say(this.e.lineCopy, 'Copy link'), 1800);
  }

  // ───────────── the row ─────────────
  /** list: [{ body, id, name, side, ready, mine }], longest here first. */
  place(list) {
    this.list = list; const n = list.length, y = groundY(AT[0], AT[1]); list.forEach((p, i) => { const S = this.stages[i], q = i - (n - 1) / 2; S.x = AT[0] + q * GAP; S.z = AT[1] + Math.abs(q) * .16; S.y = y; S.yaw = Math.atan2(EYE[0] + .9 - S.x, EYE[2] - S.z) * .8 + (p.mine ? this.spin : 0); S.mine = p.mine; p.body.stage = S; });
  }
  /** Passers-by who would stand in the picture. Asked of their script, for they are not drawn while they are in it. */
  gone(walkers, t) {
    const G = this.G ||= new Set(), o = this.o ||= {}; if (Math.abs(t - (this.goneAt ?? -9)) < .4) return G; this.goneAt = t; G.clear(); for (const w of walkers) { o.hide = false; o.x = o.z = 0; w.at(t, o, null); if (!o.hide && o.x > -31.5 && o.x < -17 && o.z > -126.4 && o.z < -115) G.add(w); } return G;
  }
  /** What the camera wants to see now: { height, distance }, a little further every frame. */
  aims(tall, S) {
    const A = this.aim, key = this.rows[Math.max(0, this.row)]?.key, W = this.page === 'Wear' ? (this.row >= 0 && /hat|face/.test(key) ? [.93, 1.9] : null) : AIM[this.page], kind = kindOf(this.try.look), h = (kind.startsWith('woman') ? 1.67 : 1.78) * (PEOPLE[kind]?.size || 1), y = W && S ? S.y + h * W[0] : tall ? 1.13 : 1.34, d = W ? W[1] * (tall ? 1.3 : 1) : tall ? 4.6 : 2.9;
    if (this.tall !== tall || this.close1 < .05) { this.tall = tall; A[0] = y; A[1] = d; } else { A[0] += (y - A[0]) * this.ease; A[1] += (d - A[1]) * this.ease; } return A;
  }
  camera(C, dt, show = false) {
    if (clock() - (this.spun || 0) > 6 && Math.abs(this.spin) > .001) { this.spin = Math.atan2(Math.sin(this.spin), Math.cos(this.spin)); this.spin *= Math.exp(-dt * 2); } const e = this.ease = 1 - Math.exp(-dt * 3.2), wide = innerWidth / innerHeight, tall = wide < 1; this.k = Math.min(1, this.k + dt * .7); this.close1 += (((this.over || clock() - this.near < 3) && !show ? 1 : 0) - this.close1) * e; const S = this.stages.find((s) => s.mine && this.list.some((p) => p.body.stage === s)), f = S ? this.close1 : 0, n = Math.max(1, this.list.length), t = clock();
    const far = tall ? 3.4 : show ? .9 + Math.max(0, n - 2) * .5 : Math.max(0, n - 2) * .5, side = show ? (tall ? 0 : -1.75) : tall ? 0 : -1.3 - Math.max(0, n - 2) * .12, fx = AT[0] + side, A = this.aims(tall, S), close = A[1], x = EYE[0] + (tall ? -2 : .7) + Math.sin(t * .21) * .06, z = EYE[2] + far, up = tall && !show ? -2.6 : 0; C.position.set(x + ((S ? S.x : x) - x) * f * (tall ? 1 : .75), EYE[1] + Math.sin(t * .27) * .02 + f * .02, z + ((S ? S.z + close : z) - z) * f); C.lookAt(fx + ((S ? S.x - (tall ? 0 : .19 * close) : fx) - fx) * f, lerp(1.12 + up, tall ? A[0] - (this.page === 'Wear' ? .2145 : .275) * close : A[0], f), AT[1]); /* upright the racks take the lower half, so whoever stands there moves up */ const fov = tall ? 50 : 42; if (Math.abs(C.fov - fov) > .1) { C.fov = fov; C.updateProjectionMatrix(); } this.eye.x = C.position.x; this.eye.y = C.position.y; this.eye.z = C.position.z;
  }
  /** Names over the heads. */
  names(C, v, on = true) {
    this.tags.forEach((T, i) => { const p = this.list[i]; if (!p || !on || !p.mine && this.close1 > .12) { this.off(T); return; } const S = p.body.stage; if (!S) return; if (this.play.crowd?.bone(p.body, 'head', M)) v.setFromMatrixPosition(M); else v.set(S.x, S.y + 1.62, S.z); v.y += p.body.hat ? .48 : .4; v.project(C); const x = Math.round((v.x * .5 + .5) * innerWidth), y = Math.round((.5 - v.y * .5) * innerHeight); if (!T.on) { T.on = true; T.e.style.display = 'block'; } if (T.x !== x || T.y !== y) { T.x = x; T.y = y; T.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; } say(T.b, p.name); say(T.i, p.sub || ''); mark(T.e, 'ready', !!p.ready); mark(T.e, 'me', !!p.mine); });
  }
  /** code, how many are here, and what there is still to wait for. */
  words(code, n, word) { say(this.e.lineCode, code.toUpperCase()); say(this.e.lineWord, word || (n < 2 ? 'Friends open the link or type the code' : `${n} of 4 here`)); this.e.lineGo.disabled = this.against && n < 2; }
}
export const sideWord = (w) => (w === HIT ? 'Hunts' : w === RUN ? 'Runs' : 'Any side');
