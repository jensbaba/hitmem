// THE LINE-UP. Whoever is in the party stands before the red steps, the way they will walk about in the street. Here you choose what you wear and which side
// you would like, and here everybody comes back to when a round is over. Also the place where friends wait for each other before they hunt together.

import * as THREE from 'three';
import { groundY } from '../layout.js';
import { lost } from '../game/pause.js';
import { HIT, RUN } from './rules.js';
import { KINDS, RACKS, codeOf, fits, kindOf, mine, own as ownHat, together } from './wear.js';
import { PAGES, altered, anybody, cameWith, from, get, hidden, kindFor, read, row, set, shows, spell, whoIs } from './own.js';
import { make, mark, say } from './board.js';
import { icon } from '../icons.js';
import { LIGHTS, shine } from '../light.js';
import { PEOPLE } from '../people.js';
import { LOOKS } from '../game/looks.js';

const $ = (id) => document.getElementById(id), clock = () => performance.now() / 1000 - lost.here, AT = [-24.6, -122.7], GAP = 1.12, EYE = [-25.6, 1.6, -117.5]; // to the left of the tables
// The pages: what is on them, the sign on the button, how high the camera looks as a part of somebody's height, and from how far.
const SHEETS = { Person: [['men', 'women', 'light'], 'look', .5, 2.85], ...Object.fromEntries(PAGES.map(([page, keys]) => [page, [keys, ...{ Body: ['body', .5, 2.85], Face: ['head', .915, 1.25], Hair: ['hair', .93, 1.5], Top: ['clothes', .68, 2.0], Legs: ['legs', .30, 2.0] }[page]]])), Extras: [['hat', 'face', 'glove', 'gun'], 'hat', .93, 1.7] };
const WORDS = { men: 'Men', women: 'Women', light: 'Light', hat: 'Hat', face: 'Face', glove: 'Gloves', gun: 'Pistol' }, SMALL = { top: 'Style', hair: 'Style', legs: 'Style', form: 'Shape', topA: 'Top colour', topB: 'Second colour', carry: 'Bag', carryA: 'Bag colour', legsA: 'Leg colour', feetA: 'Shoe colour', tone: 'Colour' };
const css = (c) => '#' + c.toString(16).padStart(6, '0'), big = (w) => w[0].toUpperCase() + w.slice(1), button = (cls, ...in1) => { const b = make('button', cls); b.type = 'button'; b.append(...in1); return b; };
/** What somebody in the list is called: by what they wear, or by their name. */
const nameOf = (kind) => LOOKS[kind]?.star || big((LOOKS[kind]?.tags || ['Somebody'])[0]);
const FREE = /Body|Face|Hair|Top|Legs/, lerp = (a, b, k) => a + (b - a) * k, M = new THREE.Matrix4(), touch = matchMedia('(pointer: coarse)').matches;

export class Lineup {
  constructor(play) {
    this.play = play; this.on = false; this.against = false; this.list = []; this.k = 0; this.near = 0; this.over = false; this.part = 'men'; this.whole = false; this.pane = { x: 0, y: 0 }; this.close1 = 0; this.eye = { x: EYE[0], y: EYE[1], z: EYE[2] }; this.ready = false; this.try = {}; this.page = 'Person'; this.alone = false; this.spin = 0; this.design = null; this.aim = [1.34, 2.9]; this.tall = null; this.stages = Array.from({ length: 4 }, (_, i) => ({ x: 0, y: 0, z: 0, yaw: 0, i, eye: this.eye, act: -9, clip: null }));
    this.box = $('line'); this.e = {}; for (const id of ['lineMode', 'lineCode', 'lineCopy', 'lineSides', 'lineRacks', 'lineCash', 'lineName', 'lineGo', 'lineWord', 'lineTags', 'lineTabs', 'lineParts', 'lineTray', 'linePrev', 'lineNext', 'lineNow', 'lineCount', 'lineBuy', 'lineZoom', 'lineMix', 'lineBack']) this.e[id] = $(id);
    this.e.lineCopy.addEventListener('click', () => this.copy()); this.e.lineGo.addEventListener('click', () => this.go());
    this.sides = [[RUN, 'Run'], [0, 'Any side'], [HIT, 'Hunt']].map(([v, s]) => { const b = make('button', '', s); b.type = 'button'; b.addEventListener('click', () => { mine().wish = v; mine().save(); this.play.sound.thing('coin'); this.changed(); }); this.e.lineSides.append(b); return [v, b]; });
    this.tabs = Object.entries(SHEETS).map(([page, [, sign]]) => { const b = button('', icon(sign), make('span', '', page)); b.addEventListener('click', () => { this.play.sound.thing('cloth'); this.open1(page); }); this.e.lineTabs.append(b); return [page, b]; });
    this.e.lineBack.append(icon('back')); this.e.lineBack.addEventListener('click', () => this.back()); this.e.lineMix.append(icon('shuffle')); this.e.lineMix.addEventListener('click', () => this.mix()); this.e.lineZoom.append(icon('zoom')); this.e.lineZoom.addEventListener('click', () => { this.whole = !this.whole; this.near = clock(); this.paint(); }); this.e.lineBuy.addEventListener('click', () => this.buy(this.part)); this.leaf(this.e.linePrev, -1); this.leaf(this.e.lineNext, 1); addEventListener('resize', () => this.measure());
    // Drag beside the choices: you turn round.
    { let from = null; this.box.addEventListener('pointerdown', (e) => { if (e.target === this.box || e.target === this.e.lineTags) { from = [e.pointerId, e.clientX, this.spin]; this.box.setPointerCapture?.(e.pointerId); } }); this.box.addEventListener('pointermove', (e) => { if (from && from[0] === e.pointerId) { this.spin = from[2] + (e.clientX - from[1]) * .011; this.spun = clock(); if (this.near > 0) this.near = clock(); } }); for (const k of ['pointerup', 'pointercancel']) this.box.addEventListener(k, () => { from = null; }); }
    // The camera comes closer once, and stays there until you have been away from the racks for a moment.
    this.e.lineRacks.addEventListener('pointerenter', (e) => { this.over = e.pointerType === 'mouse'; }); this.e.lineRacks.addEventListener('pointerleave', () => { this.over = false; this.near = clock(); });
    addEventListener('keydown', (e) => this.key(e));
    this.e.lineName.addEventListener('input', () => { const n = this.e.lineName, s = n.value.toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 10); if (n.value !== s) n.value = s; mine().name = s.trim(); mine().save(); }); this.e.lineName.addEventListener('keydown', (e) => { if (e.code === 'Enter') { e.preventDefault(); this.e.lineName.blur(); } });
    this.tags = Array.from({ length: 4 }, () => { const e = make('div', 'who'), b = make('b'), i = make('i'); e.append(b, i); this.e.lineTags.append(e); return { e, b, i, on: false, x: 0, y: 0 }; });
  }
  /** What there is to choose on this page now. The light of a party belongs to the round; a colour that shows nowhere is left out. Man or woman is part of who somebody from the street is. */
  get parts() { return SHEETS[this.page][0].filter((k) => (k !== 'light' || this.alone) && (k !== 'sex' || !whoIs(this.design)) && (!FREE.test(this.page) || !/A$|B$|tips/.test(k) || shows(this.design, k))); }
  /** Another page. Looking round changes nobody: whoever stands there can be changed piece by piece. */
  open1(page) {
    this.page = page; this.whole = false; const L = this.parts; this.part = page === 'Person' && kindOf(this.try.look).startsWith('woman') ? 'women' : L[0]; this.near = clock(); this.paint();
  }
  /** One kind of thing to choose: { list: [{ w: word, c: colour, price }], i: which one is on, still: nothing to choose here }. */
  choices(key) {
    const C = mine(), T = this.try, K = KINDS(), who = whoIs(this.design);
    if (key === 'men' || key === 'women') { const L = this.folk ||= { men: [], women: [] }; if (!L.men.length) for (const [i, k] of K.entries()) { const l = L[k.startsWith('woman') ? 'women' : 'men'], o = { w: nameOf(k), n: i, star: !!LOOKS[k].star }; if (l.some((q) => q.w === o.w)) o.w += `, ${LOOKS[k].tags[1]}`; if (o.star) l.unshift(o); else l.push(o); } const own = this.mineTile ||= { w: 'Your own', n: -1, star: true }; if (L.men[0] !== own) { L.men.unshift(own); L.women.unshift(own); } const n = who ? K.indexOf(who) : -1; return { list: L[key], i: L[key].findIndex((o) => o.n === n), now: who ? nameOf(who) + (altered(this.design) ? ', changed' : '') : 'Your own' }; }
    if (key === 'light') return { list: this.lights ||= [{ w: 'As it comes' }, ...LIGHTS.map((l) => ({ w: l.name }))], i: C.light };
    if (RACKS[key] && this.page === 'Extras') { const still = key === 'hat' && ownHat(kindOf(T.look)); return { list: (this.racks ||= {})[key] ||= RACKS[key].map((it) => ({ w: it.name.replace(/ (gloves|pistol)$/, ''), price: it.price, key: it.key })), i: still ? -1 : T[key], still, now: still ? 'Own hat' : null }; }
    const { list, chips } = row(key, this.design), m = this.known ||= new Map(), id = who ? who + key : list, i = get(this.design, key), under = hidden(this.design, key); let L = m.get(id); if (!L) { L = list.map(([w, c]) => (chips ? { w, c: c ?? null } : { w: w.replace(/^Face (?=\d)/, '') })); if (who) L.unshift({ w: 'Original', star: true, came: cameWith(this.design, key) }); m.set(id, L); } return { list: L, i: under ? -1 : who ? i + 1 : i, still: !!under, now: under || (i < 0 ? 'Original' : list[i][0]) };
  }
  title(key) { return WORDS[key] && (this.page === 'Person' || this.page === 'Extras') ? WORDS[key] : SMALL[key] || row(key, this.design).name; }
  /** From now on you are this one: somebody of your own, or somebody from the street, whose changes are kept for the next time they are chosen. */
  become(d) { const C = mine(), T = this.try, who = whoIs(d); if (LOOKS[whoIs(this.design)]?.moves && who !== whoIs(this.design)) this.act(null); /* their steps are theirs */ this.design = d; if (!who) C.own = spell(d); else if (altered(d)) C.made[who] = spell(d); else delete C.made[who]; C.look = kindFor(spell(d)); T.look = codeOf(C.look); C.save(); this.changed(); }
  /** Everything about them as it was. */
  back() { const who = whoIs(this.design); if (!who) return; this.near = clock(); this.play.sound.thing('cloth'); this.become(from(who)); }
  mix() { this.near = clock(); this.play.sound.thing('cloth'); const d = this.design, C = mine();
    if (this.page === 'Extras') { for (const k of SHEETS.Extras[0]) { const L = RACKS[k].map((_, i) => i).filter((i) => C.owns(k, i)); this.try[k] = C[k] = L[Math.floor(Math.random() * L.length)]; } C.save(); this.changed(); }
    else if (whoIs(d) && FREE.test(this.page)) { const r = anybody(Math.random, d); this.become(this.parts.filter((k) => !hidden(d, k)).reduce((o, k) => set(o, k, get(r, k)), d)); } // only what is on this page
    else this.become(anybody(Math.random, FREE.test(this.page) ? d : null)); this.nod(); }
  nod() { if (clock() - (this.acted || 0) > 2.5) { const M = LOOKS[whoIs(this.design)]?.moves; this.acted = clock(); this.act(M ? M[this.step = ((this.step ?? -1) + 1) % M.length] : Math.random() < .5 ? 'checkBag' : 'look2'); } }
  open(against, alone = false) { const C = mine(); this.on = true; this.against = against; this.alone = alone; if (alone && C.light) shine(C.light - 1); this.spin = 0; mark(this.box, 'alone', alone); { const w = codeOf(C.look); this.design = typeof w === 'string' ? read(w) : from(C.look); } this.ready = false; this.try = { look: codeOf(C.look), hat: C.hat, face: C.face, glove: C.glove, gun: C.gun }; mark(this.box, 'on', true); mark(this.box, 'against', against); mark(document.body, 'lining', true); this.box.inert = false; say(this.e.lineMode, alone ? 'Wardrobe' : against ? 'Against' : 'Together'); this.e.lineName.value = C.name; this.k = 0; this.close1 = 0; this.near = -99; this.over = false; this.open1('Person'); this.near = -99; this.play.dressHands?.(); this.play.player.free = true; if (document.pointerLockElement) { this.play.player.letGo = performance.now(); document.exitPointerLock(); } }
  shut() { if (!this.on) return; this.on = false; mark(document.body, 'lining', false); mark(this.box, 'on', false); this.box.inert = true; this.box.contains(document.activeElement) && document.activeElement.blur(); this.play.player.free = false; for (const T of this.tags) this.off(T); this.let(); this.play.dressHands?.(); }
  off(T) { if (T.on) { T.on = false; T.e.style.display = 'none'; } }

  // ───────────── clothes ─────────────
  /** The part you are busy with. */
  at(key) { this.near = clock(); if (this.part !== key) { this.part = key; this.paint(); } }
  /** An arrow: once for a press, on and on while it is held down. */
  leaf(b, d) {
    b.addEventListener('pointerdown', (e) => { if (e.button) return; this.let(); this.turn(d); const go = () => { this.turn(d); this.held = setTimeout(go, 130); }; this.held = setTimeout(go, 420); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(k, () => this.let()); b.addEventListener('click', (e) => { if (!e.detail) this.turn(d); }); // a click without a pointer comes from the keyboard
  }
  let() { clearTimeout(this.held); }
  key(e) {
    if (!this.on || e.ctrlKey || e.metaKey || e.altKey || document.body.classList.contains('paused') || document.activeElement === this.e.lineName) return; const L = this.parts, n = L.length, y = /^(ArrowDown|KeyS)$/.test(e.code) ? 1 : /^(ArrowUp|KeyW)$/.test(e.code) ? -1 : 0, x = /^(ArrowRight|KeyD)$/.test(e.code) ? 1 : /^(ArrowLeft|KeyA)$/.test(e.code) ? -1 : 0;
    if (y) { e.preventDefault(); this.at(L[(L.indexOf(this.part) + y + n) % n]); } else if (x) { e.preventDefault(); this.turn(x); } else if (e.code === 'KeyE' && !e.repeat) { this.near = clock(); this.buy(this.part); } else if (e.code === 'KeyR' && !e.repeat) this.mix(); else if (e.code === 'Tab' || e.code === 'KeyQ') { e.preventDefault(); const P = Object.keys(SHEETS), n = P.length; this.play.sound.thing('cloth'); this.open1(P[(P.indexOf(this.page) + (e.shiftKey ? n - 1 : 1)) % n]); }
  }
  /** Gloves and pistol are looked at in your own hands. */
  get hands() { return this.close1 > .5 && !this.whole && this.page === 'Extras' && /glove|gun/.test(this.part); }
  /** What you have on now: a thing on trial counts for the eye only. */
  get worn() { const T = this.try; return [T.look, ...together(kindOf(T.look), T.hat, T.face), T.glove, T.gun]; }
  get kept() { const C = mine(); return [codeOf(C.look), ...together(C.look, C.hat, C.face), C.glove, C.gun]; }
  turn(d) { const { list, i, still } = this.choices(this.part), n = list.length; if (still) { this.near = clock(); this.play.sound.thing('no'); return; } this.pick(this.part, i < 0 ? (d > 0 ? 0 : n - 1) : (i + d + n) % n); }
  /** This one. What is not yours yet is only tried on. */
  pick(key, i) {
    const C = mine(), T = this.try, was = this.choices(key); this.near = clock(); if (was.still) { this.play.sound.thing('no'); return; } if (was.i === i) { this.nod(); return; } const S = (s) => this.play.sound.thing(s);
    if (key === 'men' || key === 'women') { const o = was.list[i]; S('cloth'); if (o.star) this.acted = 0; const who = KINDS()[o.n]; this.become(o.n < 0 ? read(C.own) : C.made[who] ? read(C.made[who]) : from(who)); this.nod(); return; }
    else if (key === 'light') { C.light = i; if (i) shine(i - 1); C.save(); S('coin'); this.paint(); return; }
    else if (this.page === 'Extras') { S(key === 'gun' ? 'thud' : 'cloth'); T[key] = i; if (C.owns(key, i)) C[key] = i; }
    else { S('cloth'); this.become(set(this.design, key, whoIs(this.design) ? i - 1 : i)); if (!/Face|Hair/.test(this.page)) this.nod(); return; }
    C.save(); if (!/glove|gun/.test(key)) this.nod(); this.changed();
  }
  buy(key) { const C = mine(), T = this.try, it = this.page === 'Extras' && RACKS[key]?.[T[key]]; if (!it || C.owns(key, T[key])) return; if (C.cash < it.price) { this.play.sound.thing('no'); this.short = it.price - C.cash; this.paint(); const E = this.e.lineCash; E.classList.remove('shake'); void E.offsetWidth; E.classList.add('shake'); clearTimeout(this.again1); this.again1 = setTimeout(() => { this.short = 0; this.paint(); }, 1600); return; } C.cash -= it.price; C[key] = T[key]; C.gain(key, T[key]); this.play.sound.thing('cash'); this.act('laugh'); this.changed(); }
  changed() { this.unready(); this.paint(); this.play.dressHands?.(); }
  unready() { if (this.ready) { this.ready = false; this.paint(); } }
  act(clip) { const S = this.stages.find((s) => s.mine); if (S) { S.clip = clip; S.act = clock(); } }
  paint() {
    const C = mine(), T = this.try, E = this.e; let L = this.parts; if (!L.includes(this.part)) this.part = L[0]; const key = this.part, q = this.choices(key), it = q.list[q.i]; for (const [page, b] of this.tabs) { mark(b, 'lit', page === this.page); b.setAttribute('aria-pressed', String(page === this.page)); }
    // The parts of this page: a word each, and the colour it has now.
    { const id = this.page + L.join(); if (this.partsAre !== id) { this.partsAre = id; this.chips = L.map((k) => { const i = make('i'), w = make('span'), b = button('', ...(this.page === 'Extras' ? [icon(k)] : [i]), w); b.addEventListener('click', () => { this.play.sound.thing('coin'); this.at(k); }); return { k, b, i, w }; }); E.lineParts.replaceChildren(...this.chips.map((o) => o.b)); } for (const { k, b, i, w } of this.chips) { const s = k === key ? q : this.choices(k), c = s.list[s.i]?.c ?? s.list[s.i]?.came; say(w, this.title(k)); mark(b, 'lit', k === key); b.setAttribute('aria-pressed', String(k === key)); mark(i, 'on', c !== undefined); mark(i, 'none', c === null); if (c != null) i.style.background = css(c); else i.style.background = ''; } }
    say(E.lineNow, q.now || it.w); say(E.lineCount, q.i < 0 ? '' : `${q.i + 1} / ${q.list.length}`); E.linePrev.disabled = E.lineNext.disabled = !!q.still; { const own = this.page !== 'Extras' || q.still || C.owns(key, q.i); E.lineBuy.hidden = own; E.lineCount.hidden = !own; if (!own) { say(E.lineBuy, `Buy $${it.price}`); mark(E.lineBuy, 'poor', C.cash < it.price); } }
    // The tray: everything there is.
    const Y = E.lineTray; if (this.trayIs !== q.list) { this.trayIs = q.list; mark(Y, 'dots', q.list[0].c !== undefined || q.list[1]?.c !== undefined); this.tiles = q.list.map((o, i) => { const b = button(o.c !== undefined ? 'dot' : 'tile'); if (o.c !== undefined) { b.title = o.w; b.setAttribute('aria-label', o.w); mark(b, 'none', o.c === null); if (o.c !== null) b.style.background = css(o.c); } else { b.textContent = o.w; if (o.star) b.classList.add('star'); if (o.price) { b.fee = make('i', '', `$${o.price}`); b.append(b.fee); } } b.addEventListener('click', () => this.pick(this.part, i)); return b; }); Y.replaceChildren(...this.tiles); Y.scrollTop = 0; this.trayAt = -1; }
    mark(Y, 'still', q.still); this.tiles.forEach((b, i) => { mark(b, 'lit', i === q.i); b.setAttribute('aria-pressed', String(i === q.i)); if (b.fee) b.fee.hidden = C.owns(key, i); }); if (q.i !== this.trayAt) { this.trayAt = q.i; const b = this.tiles[q.i]; if (b) { const y = b.offsetTop - Y.offsetTop; if (y < Y.scrollTop + 4 || y + b.offsetHeight > Y.scrollTop + Y.clientHeight - 4) Y.scrollTop = y - Y.clientHeight / 2 + b.offsetHeight / 2; } } E.lineBack.hidden = !altered(this.design); mark(E.lineZoom, 'lit', this.whole); E.lineZoom.setAttribute('aria-pressed', String(this.whole)); { const w = this.whole !== /Person|Body/.test(this.page) ? 'Whole person' : 'Closer'; if (E.lineZoom.title !== w) { E.lineZoom.title = w; E.lineZoom.setAttribute('aria-label', w); } }
    say(this.e.lineCash, this.short ? `$${this.short} short` : `$${C.cash}`); for (const [v, b] of this.sides) { mark(b, 'lit', C.wish === v); b.setAttribute('aria-pressed', String(C.wish === v)); } mark(this.e.lineGo, 'lit', this.ready); say(this.e.lineGo, this.against ? (this.ready ? 'Ready' : 'Ready?') : this.alone ? 'Play' : 'Start'); this.measure();
  }
  /** How much of the picture the page covers: whoever stands there moves into the middle of the rest. */
  measure() { if (!this.on) return; const b = this.box.querySelector('#lineBox'); this.pane.x = (b.offsetLeft + b.offsetWidth) / innerWidth; this.pane.y = b.offsetHeight / innerHeight; }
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
    const A = this.aim, [, , up, far] = SHEETS[this.whole ? (/Person|Body/.test(this.page) ? 'Face' : 'Person') : this.page === 'Extras' && /glove|gun/.test(this.part) ? 'Person' : this.page], kind = kindOf(this.try.look), h = (kind.startsWith('woman') ? 1.67 : 1.78) * (PEOPLE[kind]?.size || 1), y = S ? S.y + h * up : 1.1, d = tall ? far * .82 / Math.max(.42, 1 - this.pane.y) * (far > 2.5 ? 1 : .8) : far;
    if (this.tall !== tall || this.close1 < .05) { this.tall = tall; A[0] = y; A[1] = d; } else { A[0] += (y - A[0]) * this.ease; A[1] += (d - A[1]) * this.ease; } return A;
  }
  camera(C, dt, show = false) {
    if (clock() - (this.spun || 0) > 6 && Math.abs(this.spin) > .001) { this.spin = Math.atan2(Math.sin(this.spin), Math.cos(this.spin)); this.spin *= Math.exp(-dt * 2); } const e = this.ease = 1 - Math.exp(-dt * 3.2), wide = innerWidth / innerHeight, tall = wide < 1; this.k = Math.min(1, this.k + dt * .7); this.close1 += (((this.alone || this.over || clock() - this.near < 6) && !show ? 1 : 0) - this.close1) * e; const S = this.stages.find((s) => s.mine && this.list.some((p) => p.body.stage === s)), f = S ? this.close1 : 0, n = Math.max(1, this.list.length), t = clock();
    const far = tall ? 3.4 : show ? .9 + Math.max(0, n - 2) * .5 : Math.max(0, n - 2) * .5, side = show ? (tall ? 0 : -1.75) : tall ? 0 : -1.3 - Math.max(0, n - 2) * .12, fx = AT[0] + side, A = this.aims(tall, S), close = A[1], x = EYE[0] + (tall ? -2 : .7) + Math.sin(t * .21) * .06, z = EYE[2] + far, up = tall && !show ? -2.6 : 0; C.position.set(x + ((S ? S.x : x) - x) * f * (tall ? 1 : .75), EYE[1] + Math.sin(t * .27) * .02 + f * .02, z + ((S ? S.z + close : z) - z) * f); C.lookAt(fx + ((S ? S.x - (tall ? 0 : this.pane.x * .384 * wide * close) : fx) - fx) * f, lerp(1.12 + up, tall ? A[0] - this.pane.y * .466 * close : A[0], f), AT[1]); /* upright the racks take the lower half, so whoever stands there moves up */ const fov = tall ? 50 : 42; if (Math.abs(C.fov - fov) > .1) { C.fov = fov; C.updateProjectionMatrix(); } this.eye.x = C.position.x; this.eye.y = C.position.y; this.eye.z = C.position.z;
  }
  /** Names over the heads. */
  names(C, v, on = true) {
    this.tags.forEach((T, i) => { const p = this.list[i]; if (!p || !on || p.mine && this.alone || !p.mine && this.close1 > .12) { this.off(T); return; } const S = p.body.stage; if (!S) return; if (this.play.crowd?.bone(p.body, 'head', M)) v.setFromMatrixPosition(M); else v.set(S.x, S.y + 1.62, S.z); v.y += p.body.hat ? .48 : .4; v.project(C); const x = Math.round((v.x * .5 + .5) * innerWidth), y = Math.round((.5 - v.y * .5) * innerHeight); if (!T.on) { T.on = true; T.e.style.display = 'block'; } if (T.x !== x || T.y !== y) { T.x = x; T.y = y; T.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; } say(T.b, p.name); say(T.i, p.sub || ''); mark(T.e, 'ready', !!p.ready); mark(T.e, 'me', !!p.mine); });
  }
  /** code, how many are here, and what there is still to wait for. */
  words(code, n, word) { say(this.e.lineCode, code.toUpperCase()); say(this.e.lineWord, word || (n < 2 ? 'Friends open the link or type the code' : `${n} of 4 here`)); this.e.lineGo.disabled = this.against && n < 2; }
}
export const sideWord = (w) => (w === HIT ? 'Hunts' : w === RUN ? 'Runs' : 'Any side');
