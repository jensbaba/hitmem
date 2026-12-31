// AGAINST EACH OTHER. A second game in the same street: play.js hands it the whole frame while it is on.
//
//   line-up --> (all ready, whoever is here longest deals) --> card --> play --> result --> line-up
//
// Everybody carries the deal of the round in every message: [seed, round], when it began, who is who, and how it ended. Whoever has been here longest of those
// who play decides when it is over; when he leaves, the next one does. What a player does is his own word (rules.js), so a shot counts when it hit on
// the screen of whoever fired it, and hurts when it arrives.
import * as THREE from 'three';
import { rng } from '../kit.js';
import { U } from '../style.js';
import { groundY, isRoad } from '../layout.js';
import { lost } from '../game/pause.js';
import { CHASE, E, FIND, GUN, HELP, HIT, JOBS, LIE, MOMENT, POSE, POSES, PRICE, RING, RUN, SHOW, WRONG, deal, line, modeOf, moments, points, SNITCH, terms } from './rules.js';
import { Body, F } from './foe.js';
import { lightOf, shine } from '../light.js';
import { Folk } from './folk.js';
import { Spots } from './spots.js';
import { Screens } from './screens.js';
import { Shop } from './shop.js';
import { Board, TINT, mark, say, see } from './board.js';
import { sideWord } from './lineup.js';
import { Snitch } from './snitch.js';
import { icon, pad, set } from '../icons.js';
import { KINDS, codeOf, diceOf, fits, kindOf, mine } from './wear.js';

const PI = Math.PI, DAY = 172800, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), clock = () => performance.now() / 1000 - lost.here, r2 = (v) => Math.round(v * 100) / 100, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), smooth = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const since = (t, T) => { const d = t - T; return d > DAY / 2 ? d - DAY : d < -DAY / 2 ? d + DAY : d; };
const touch = matchMedia('(pointer: coarse)').matches, MAG = 7, RED = '#ff5a44', PALE = '#f5efe2', GOLD = '#ffcf87';
const WORD = { [FIND]: { [HIT]: 'Find', [RUN]: 'Blend in' }, [CHASE]: { [HIT]: 'Hunt', [RUN]: 'Run' }, [RING]: { [HIT]: 'Find', [RUN]: '' } };
const ACT = { 1: 'Look up', 2: 'Film', 3: 'Applaud', 4: 'Wave', 5: 'Take a photo' }, NAMES = { phone: 'Phone', box: 'Screens', hole: 'Manhole', valve: 'Steam', plinth: 'Statue', scout: 'Lookout', dump: 'Dumpster', food: 'Coffee', seller: 'Street sale', drop: 'Envelope' };

/** What a hand can do at something of things/; asking costs nothing. */
const P0 = (R, o, at, run, t) => { const a = o.wait > t ? null : o.toy.use(o, at, run, t); if (a) a.icon = o.type; return a; };

export class Rival {
  constructor(play) {
    this.play = play; const ctx = play.ctx; this.spots = play.spots ||= new Spots(ctx); this.things = play.toys(); this.spots.things = this.things; this.spots.rival = this; this.folk = new Folk(play.walkers); this.snitch = new Snitch((p, r) => this.folk.eyes(p, r, this.sight), (w, p, r) => w.x !== undefined && Math.hypot(w.x - p.x, w.z - p.z) < r && this.sight(w.x, w.z, p.x, p.z), (w) => this.folk.bent.get(w)?.kind === 'call'); this.screens = new Screens(play); this.board = new Board(this); this.shop = new Shop(this); this.line = play.lineup;
    this.me = new Body('me'); this.me.self = true; this.foes = new Map(); this.phase = 'line'; this.v = new THREE.Vector3(); this.p = { x: 0, z: 0 }; this.cam = { r: 2.5, x: 0, y: 0, z: 0, on: false }; this.all = []; this.last = 0; this.reset();
    this.tags = Array.from({ length: 14 }, () => { const e = document.createElement('div'), n = document.createElement('span'), i = icon(); e.className = 'tag'; e.append(document.createElement('b'), i, n); play.el.tags.append(e); return { e, n, i, on: false, x: NaN, y: NaN, k: '', c: '', s: '' }; });
  }
  reset() {
    this.R = null; this.D = null; this.round = -1; this.total = 0; this.wins = 0; this.seats = null; this.side = 0; this.s = 'y'; this.T = terms(FIND, 1, 1); this.u = 0; this.phase = 'line'; this.fresh();
  }
  /** Pockets and wounds at the start of a round. */
  fresh() {
    this.hp = this.T.hp; this.snitch.reset(); this.cash = 0; this.bag = { mags: 2, crack: 0, vest: false }; this.fast = this.rush = 0; this.mask = 0; this.done = new Set(); this.jobs = 0; this.got = 0; this.wrongs = 0; this.away = false; this.outside = false; this.outAt = 0; this.help = 0; this.downAt = 0; this.hurtAt = -9; this.can = null; this.busy = null; this.seekAt = 0; this.inside = null; this.flags = 0; this.nodBy = 0; this.over = null; this.card = false; this.cracks = []; this.known = new Map(); this.cool = new Map(); this.moment = null; this.did = 0; this.stun = 0; this.shoved = -9; this.askAt = -9; this.paid = 0; this.tipAt = 1; this.voidAt = 0; this.again = 0; this.wasAway = 0; this.pointAt = 0; this.fell = 0; this.turnTo = 0; this.lostS = 0; this.lockTill = this.calmTill = this.graspAt = 0;
  }

  // ───────────────────────── in and out ─────────────────────────
  enter() { mark(document.body, 'versus', true); this.reset(); this.foes.clear(); this.toLine(); }
  toLine() { this.stop(); this.phase = 'line'; this.s = 'y'; this.D = this.D && { ...this.D }; this.board.hide(); this.line.open(true); this.play.veil = 1; this.play.dark = 0; this.lens(42); }
  leave() { mark(document.body, 'versus', false); this.stop(); this.line.shut(); this.board.hide(); for (const id of this.foes.keys()) this.play.wheel.drop(id); this.foes.clear(); for (const T of this.tags) this.untag(T); this.reset(); }
  /** The street as it was before the round. */
  stop() {
    const P = this.play, p = P.player; this.shop.close(); this.spots.clear(); this.folk.close(); this.screens.off(); P.wheel.clear(); P.street?.clear(); P.arms?.hide(); P.drawn = P.trigger = P.picture = false; for (const m of P.marks) m.until = 0; P.cue.until = 0; p.walk = 2; p.run = 5.2; p.still = false; p.slow = 0; p.eyes = true; this.cam.on = false; this.me.stage = null; for (const f of this.foes.values()) f.stage = null; P.world.visible = true;
  }
  lens(f) { const C = this.play.camera; if (C.fov !== f) { C.fov = f; C.updateProjectionMatrix(); } }
  players(m, ids) { for (const id of [...this.foes.keys()]) if (!m.has(id)) { this.play.wheel.drop(id); this.foes.delete(id); this.line.unready(); } for (const [id, q] of m) { let f = this.foes.get(id); if (!f) { this.foes.set(id, f = new Body(id)); if (this.phase === 'line') this.line.unready(); } f.take(q); } }
  lost() { this.foes.clear(); if (this.phase === 'play') this.toLine(); }
  restart() { if (this.phase === 'play' && !this.over) { this.say(E.end); if (this.keeper()) this.close([0, 9, 0]); } }

  // ───────────────────────── the round ─────────────────────────
  get ids() { return this.play.ids; }
  name(id) { const n = id === this.play.id ? mine().name : this.foes.get(id)?.name; return n || `PLAYER ${Math.max(0, this.ids.indexOf(id)) + 1}`; }
  /** Everybody's letter in this round; whoever left is out. */
  stateOf(s) { if (s.id === this.play.id) return this.s; const f = this.foes.get(s.id); if (!f || f.gone) return 'o'; const r = f.g0?.r; if (r && this.R && r[1] === this.R[1] && r[0] === this.R[0]) { f.was = this.R[0]; return f.s; } return f.was !== this.R?.[0] && this.u < 25 ? 'h' : 'o'; } // a slow machine may need a while to arrive
  body(s) { return s.id === this.play.id ? this.me : this.foes.get(s.id); }
  keeper() { for (const s of this.seats || []) { if (s.id === this.play.id) return true; const f = this.foes.get(s.id); if (f && !f.gone && this.ids.includes(s.id)) return false; } return false; }
  /** Somebody else is a round further, or in the same one by another deal, or knows how it ended. */
  follow(t) {
    const rank = this.play.rank(); for (const f of this.foes.values()) {
      const g = f.g0, r = g?.r, d = g?.q?.d; if (!r || !d) continue; const stale = d.f.length || since(t, d.t) > 900; if (r[1] > this.round || r[1] === this.round && this.R && r[0] !== this.R[0] && this.ids.indexOf(f.id) < rank) { if (stale) { if (this.phase !== 'play') this.round = r[1]; } else this.begin(r, d, t); }
      else if (this.R && r[0] === this.R[0] && r[1] === this.R[1] && this.phase === 'play' && !this.over && d.w.length === this.seats.length) d.w.forEach((w, i) => this.sit(i, w[1], w[5] | 0)); // whoever missed a gun changing hands reads it here
      if (this.R && r[0] === this.R[0] && r[1] === this.R[1] && d.f.length && this.D && !this.D.f.length && this.phase === 'play') this.close(d.f);
    }
  }
  /** All of them ready: whoever is here longest deals. */
  offer(t) {
    const L = this.ids.filter((id) => id === this.play.id || this.foes.get(id) && !this.foes.get(id).gone), ok = L.length > 1 && L.every((id) => (id === this.play.id ? this.line.ready : this.foes.get(id).s === 'y' && this.foes.get(id).a5[1])); if (!ok) { this.again = 0; return; } if (!this.again) this.again = clock() + .9; if (clock() < this.again || L[0] !== this.play.id) return;
    const k = this.line.kept, W = (id) => (id === this.play.id ? [mine().wish, k[0], k[1], k[2]] : [this.foes.get(id).a5[0], this.foes.get(id).a5[2], this.foes.get(id).a5[3], this.foes.get(id).a5[4]]), round = Math.max(0, this.round + 1), sides = deal(round, L.map((id) => ({ id, wish: W(id)[0] }))), h = sides.filter((s) => s === HIT).length, m = modeOf(h, L.length - h);
    this.begin([1 + Math.floor(Math.random() * 1e9), Math.min(99999, round)], { t: r2(t + .5), m, f: [], w: L.map((id, i) => [id, sides[i], ...W(id).slice(1)]) }, t);
  }
  begin(R, D, t) {
    this.stop(); this.line.shut(); this.R = R; this.D = { t: D.t, m: D.m, f: D.f.slice(), w: D.w.map((w) => w.slice()) }; this.round = R[1]; const P = this.play, p = P.player; this.seats = D.w.map((w, i) => ({ i, id: w[0], side: w[1], look: w[2] || 0, hat: w[3] | 0, face: w[4] | 0, n: w[5] | 0 })); const h = this.seats.filter((s) => s.side === HIT).length, T = this.T = terms(D.m, h, this.seats.length - h), seat = this.seat = this.seats.find((s) => s.id === P.id) || null;
    this.fresh(); this.base = new Map([...this.foes].map(([id, f]) => [id, f.a5[5] || 0])); this.phase = 'play'; this.u = since(t, D.t); this.side = seat ? seat.side : 0; this.s = seat ? 'h' : 'o'; this.cash = this.side === RUN ? T.cash[1] : T.cash[0]; P.mag = MAG; P.shot1 = null; P.pain = P.jolt = P.fall = 0; P.hasPicture = false;
    shine(lightOf(R[0])); try { P.ctx.fame?.place(R[0]); } catch (e) { console.error(e); } try { P.happenings?.reseed(R[0]); } catch (e) { P.fail('happenings', e); } this.things.bad.clear(); this.spots.deal(R[0], { ...T, t0: D.t }); this.folk.open(R[0], D.t); this.folk.guests(this.spots.actors); this.looks = moments(R[0], T.time + T.head); this.moment = null;
    for (const s of this.seats) { const f = this.body(s); if (f) { f.side = s.side; f.wear(s.look, s.hat, s.face); if (f !== this.me) f.trail.length = 0; } if (s.side === RUN || T.mode === RING) this.folk.doubles(kindOf(s.look), s.hat, s.face, T.crowd, R[0] + s.i * 131, D.t, 1e3, 1e3, this.spots.mid, T.span); this.known.set(s.i, [s.look, s.hat, s.face]); }
    if (seat) { const s = this.where(seat, R[0]); p.place(s[0], s[1], s[2]); p.pitch = .02; p.dyaw = p.dpitch = 0; this.me.px = p.x; this.me.pz = p.z; this.me.yaw = this.turnTo = p.yaw; this.me.trail.length = 0; } P.fit(); P.veil = 1; P.dark = 0; if (!touch) P.catchMouse?.(); P.ctx.canvas?.focus?.({ preventScroll: true }); this.deck(); P.sound.begin();
  }
  /** Far from the other side, near one's own. */
  where(seat, seed) { const q = rng(seed ^ 0x77), way = q() < .5 ? 1 : -1, T = this.T, own = this.seats.filter((s) => s.side === seat.side).indexOf(seat), ring = T.mode === RING, k = ring ? (seat.i / Math.max(1, this.seats.length - 1) * 2 - 1) * .40 : (seat.side === RUN ? 1 : -1) * way * (T.mode === CHASE ? .16 : .34), z = clamp(this.spots.mid + k * T.span, -214, 214), x = (seat.i + (way > 0 ? 1 : 0)) % 2 ? -11 : 10.4, s = this.play.spawn(ring ? 0 : own, x, z); return [s[0], s[1], z > this.spots.mid ? 0 : PI]; }
  /** Whom I am after: everybody on the other side, or the next one in the ring who is still here. */
  quarry() { if (this.T.mode !== RING) return this.seats.filter((s) => s.side === RUN); const L = this.seats, n = L.length; for (let k = 1; k < n; k++) { const s = L[(this.seat.i + k) % n], f = this.foes.get(s.id); if (f && !f.gone) return [s]; } return []; }
  deck() {
    const S = this.side, T = this.T, h = this.seats.filter((s) => s.side === HIT).length, r = this.seats.length - h; this.card = true; if (!this.seat) { this.board.card(line(h, r), 'You play in the next round', TINT[0], [], ''); return; }
    const ring = T.mode === RING, L = S === HIT ? this.quarry() : [this.seat], pics = this.picture(L); let big = WORD[T.mode][S], small = ''; if (S === HIT) { if (L.length === 1) big = `${big} ${this.name(L[0].id)}`; small = ring ? `Somebody has your picture too. First to ${T.goal}` : T.mode === CHASE ? `Before the cab comes. ${WRONG} wrong people and it is over` : `${WRONG} wrong people and it is over. Watch your back: they can take your gun`; } else small = T.mode === CHASE ? 'A cab comes for you. Stay alive until then' : `${T.jobs} errands, then get out. Or take the gun from behind`; this.board.card(big, small, ring ? TINT[0] : TINT[S], pics.map((p) => ({ ...p, name: S === RUN ? 'You' : p.name })), T.head);
  }
  /** Pictures of these seats as they are known, on canvases that stay. */
  picture(L) { return L.slice(0, 3).map((s, i) => { const o = this.board.photos[i], k = this.known.get(s.i), key = k.join('/'); if (o.key !== key || o.id !== s.id) { const kind = kindOf(k[0]); if (this.play.portrait(kind, k[1], k[2], o.c)) { o.key = key; } o.id = s.id; } o.name = this.name(s.id); this.play.hasPicture = true; return o; }); }
  newPicture() { for (const s of this.quarry()) { const f = this.foes.get(s.id); if (f) this.known.set(s.i, f.b20.slice(7, 10)); } this.picture(this.quarry()); this.play.sound.paper(); this.board.tell(touch ? 'New picture' : 'New picture. Tab: look'); }

  /** Who is still in it, and is it over? Only the keeper asks. */
  judge() {
    if (this.u > 8 && !this.seats.some((s) => s.id === this.play.id || this.ids.includes(s.id) && this.foes.get(s.id) && !this.foes.get(s.id).gone)) { this.toLine(); return; } // everybody of this round has left
    if (!this.keeper() || this.D.f.length) return; const T = this.T, S = this.seats, left = T.time + T.head - this.u;
    if (T.mode === RING) { let top = 0, who = 0, here = 0; for (const s of S) { const n = s.id === this.play.id ? this.got : this.foes.get(s.id)?.got || 0; if (this.stateOf(s) !== 'o') here++; if (n > top) { top = n; who = s.i; } } if (top >= T.goal || left <= 0 || here < 2 && this.u > 7) this.close([10 + who, top >= T.goal ? 1 : here < 2 ? 6 : 4, top]); return; }
    const L = (side) => S.filter((s) => s.side === side).map((s) => this.stateOf(s)), h = L(HIT), r = L(RUN), away = r.filter((s) => s === 'e').length, up = r.filter((s) => s === 'h').length, won = away * 2 >= r.length && away > 0;
    if (h.every((s) => s === 'o')) this.close([RUN, h.length === S.filter((s) => s.side === HIT && !this.foes.get(s.id) && s.id !== this.play.id).length ? 6 : 3, away]); else if (!up) this.close([won ? RUN : HIT, won ? 1 : 2, away]); else if (left <= 0) this.close([won ? RUN : HIT, 4, away]);
  }
  /** f = [who won, why, how many]. 1 away or first, 2 all caught, 3 void, 4 time, 6 nobody left, 9 called off. */
  close(f) {
    if (this.over || !this.D) return; this.D.f = f.slice(0, 3); const [w, why] = f, ring = this.T.mode === RING, mineWin = this.seat && (ring ? w - 10 === this.seat.i : w === this.side), P = this.play; this.over = { at: clock(), f, won: !!mineWin, shown: false }; this.shop.close(); P.drawn = false; this.busy = this.can = null; if (why !== 9) P.sound.end(!!mineWin); if (why === 9 || !this.seat && !this.seats) this.over.at -= 3;
  }
  score(end = false) { return points(this.side, { away: this.away, jobs: this.jobs, got: this.got, won: end && this.over ? this.over.won : false }); }
  /** The result, before the row of players. */
  result() {
    this.over.shown = true; const [w, why, n] = this.over.f, ring = this.T.mode === RING; if (this.seat && why !== 9) { const q = this.score(true), C = mine(); this.total += q; if (this.over.won) this.wins++; C.cash = Math.min(999, C.cash + Math.round(this.cash / 2) + 5 * q); C.save(); } this.phase = 'over'; /* only now: the last hit may arrive after the end */ this.stop(); this.play.veil = 1; this.play.dark = 0; this.lens(42); this.line.k = 0; this.board.hide();
    const big = why === 9 ? 'Called off' : why === 6 ? 'Nobody left' : ring ? `${this.name(this.seats[w - 10]?.id)} wins` : why === 3 ? 'Contract void' : w === RUN ? 'Got away' : why === 4 ? 'Out of time' : 'Caught', small = why === 9 ? '' : ring ? `${n} hits` : why === 3 ? `${WRONG} wrong people. The runners win` : w === RUN ? 'The runners win' : 'The hitmen win', L = [];
    for (const s of this.seats) { const me = s.id === this.play.id, f = this.foes.get(s.id), st = this.stateOf(s), got = me ? this.got : f?.got || 0, won = ring ? w - 10 === s.i : w === s.side; if (!me && !f) continue; let jobs = 0; for (let m = me ? this.mask : f.mask; m; m &= m - 1) jobs++; const n = why === 9 ? 0 : points(s.side, { away: st === 'e', jobs, got, won }); L.push({ side: ring ? 0 : s.side, name: this.name(s.id), me, what: s.side === RUN ? (st === 'e' ? 'got away' : st === 'h' ? 'not caught' : 'caught') : `${got} ${got === 1 ? 'hit' : 'hits'}`, points: n, total: me ? this.total : (this.base?.get(s.id) || 0) + n }); } L.sort((a, b) => b.points - a.points); this.board.end({ big, small, tint: ring ? TINT[0] : TINT[w] || TINT[0], rows: L });
  }

  // ───────────────────────── each frame ─────────────────────────
  /** One part that fails must not hold up the round of the others. */
  oops(part, e) { this.bad ||= new Set(); if (!this.bad.has(part)) { this.bad.add(part); console.error(`Against each other: ${part}.`, e); } }
  frame(t, dt) {
    const P = this.play, now = clock(); if (now - this.last > 2) for (const f of this.foes.values()) f.fresh = now; this.last = now; P.t = this.t = t; P.wheel.id = P.id; U.uTime.value = t; for (const f of this.foes.values()) { f.step(dt, t); const c = this.phase === 'play' && f.s === 'h' && f.g0?.c && f.track.car || null; P.wheel.hear(f.id, c, f.person); f.car = !!(c && P.wheel.mates.get(f.id)?.car); }
    if (this.phase === 'play') this.hear(t); this.follow(t); if (this.phase === 'play') { this.u = since(t, this.D.t); try { this.street(t, dt); } catch (e) { this.oops('street', e); } if (this.phase === 'play') { this.judge(); if (this.over && now - this.over.at > this.tail()) this.result(); } } else { if (this.phase === 'over' && now - this.over.at > this.tail() + SHOW) this.toLine(); try { this.lobby(t, dt); } catch (e) { this.oops('line-up', e); } }
    if (this.over && this.phase === 'play') P.dark = now - this.over.at > this.tail() - .8 ? 1 : 0; try { this.scenery(t, dt); } catch (e) { this.oops('scenery', e); } try { this.ears(dt); this.board.step(); this.glass(dt); this.signs(); } catch (e) { this.oops('glass', e); } this.send(); P.renderer.info.reset(); P.post.render(t, dt);
  }
  lobby(t, dt) {
    const P = this.play, C = P.camera, L = this.line, show = this.phase === 'over', w = show && this.over ? this.over.f[0] : 0, list = []; const w5 = L.worn; if (!show) this.me.wear(w5[0], w5[1], w5[2]); this.me.s = 'y';
    for (const id of this.ids) { const me = id === P.id, f = me ? this.me : this.foes.get(id); if (!f) continue; const a = f.a5; if (!me && !show && f.s === 'y') f.wear(a[2], a[3], a[4]); list.push({ body: f, id, mine: me, name: this.name(id), ready: !show && (me ? L.ready : f.s === 'y' && a[1]), sub: show ? '' : me ? (L.ready ? 'Ready' : sideWord(mine().wish)) : f.s !== 'y' ? 'Still playing' : a[1] ? 'Ready' : sideWord(a[0]) }); }
    if (!list.length) list.push({ body: this.me, id: P.id, mine: true, name: this.name(P.id), ready: L.ready, sub: L.ready ? 'Ready' : sideWord(mine().wish) }); L.place(list);
    if (show) for (const p of list) { const s = this.seats?.find((q) => q.id === p.id), S = p.body.stage, won = s && (this.T.mode === RING ? w - 10 === s.i : s.side === w); if (clock() - S.act > 3.4 + S.i * .3) { S.act = clock(); S.clip = won ? ['applaud', 'laugh', 'waveHi'][S.i % 3] : ['shrug', 'foldArms', 'c_dustHands'][S.i % 3]; } }
    P.player.still = true; P.player.dyaw = P.player.dpitch = 0; L.camera(C, dt, show); C.updateMatrixWorld(); U.uCam.value.copy(C.position); P.sun.follow(C.position.x, C.position.z); L.names(C, this.v, !show); P.arms?.update(dt, C, !show && L.hands, 0, 0, 0, 0, false);
    if (!show) { const away = this.round >= 0 && [...this.foes.values()].some((f) => f.s !== 'y' && f.g0?.q?.d && !f.g0.q.d.f.length), n = list.filter((p) => p.ready).length; L.words(P.code, list.length, P.gap ? 'Reconnecting…' : away ? 'A round is on. You are in the next one' : n && n < list.length ? `${n} of ${list.length} ready` : ''); this.offer(t); }
  }

  /** Walking, looking, and what the hands do. */
  street(t, dt) {
    const P = this.play, p = P.player, C = P.camera, D = P.wheel, S = this.side, T = this.T, now = clock(), u = this.u, dy = p.dyaw, dp = p.dpitch; p.dyaw = p.dpitch = 0; const until = S === HIT && T.mode !== RING ? T.head : T.mode === RING ? 5 : 4.2, start = this.s === 'h' && !this.over && u > (S === RUN ? 2.6 : until); if (this.card && u > until) { this.card = false; this.board.uncard(); this.board.tell(S === RUN ? (T.mode === CHASE ? 'They are coming' : 'Do what the others do') : touch ? 'Picture: ask people' : 'Tab: picture, and ask people', 4.5); }
    if (S === HIT && this.card && this.seat) P.veil = Math.max(P.veil, .72);
    this.crowdActs(t); if (this.stun > 0) this.stun -= dt; const free = start && !this.inside && !this.shop.open && this.stun <= 0; if (!free && D.on) D.leave(true); if (this.busy && !this.hold(t, dt)) this.busy = null;
    p.still = !free || !!this.busy; const quick = this.fast > 0 || this.rush > 0 ? 1.18 : 1; this.fast = Math.max(0, this.fast - dt); this.rush = Math.max(0, this.rush - dt); p.walk = (S === RUN ? 1.55 : 2) * quick; p.run = (S === RUN ? 5.45 : 5.2) * quick; if (now < this.lockTill) p.run = p.walk; if (this.graspAt && now > this.graspAt) { this.graspAt = 0; this.board.tell('Missed', 1.6); } p.slow = Math.max(P.pain * .25, P.drawn ? .12 : 0);
    if (this.s !== 'h' && this.s !== 'd') { this.watch(dt, t); } else {
      D.carry(dt); if (D.on) try { p.dyaw = dy; p.dpitch = dp; D.update(t, dt); } catch (e) { console.error(e); D.leave(true); } else if (this.things.ride) this.things.carry(t, dt); else if (!this.inside && this.s === 'h') try { p.update(t, dt, P.walkers); } catch (e) { console.error(e); }
      if (!D.on) { const v = Math.hypot(p.vx, p.vz), moving = v > .35 && !p.still; if (S === RUN || this.inside) { if (moving) this.turnTo = Math.atan2(-p.vx, -p.vz); this.me.yaw += turn(this.me.yaw, this.turnTo) * (1 - Math.exp(-dt * 9)); } else this.me.yaw = this.turnTo = p.yaw; }
      const b = this.me; if (this.s === 'd' && b.s !== 'd') b.downAt = now; b.s = this.s; b.side = S; b.flags = this.flags; b.drawn = P.drawn; b.car = D.on; b.move(p.x, p.y, p.z, b.yaw, D.on || this.inside && !this.inside.toy ? 0 : p.speed, dt); b.step(0, t);
      P.pain = Math.max(0, P.pain - dt / 1.5); P.jolt = Math.max(0, P.jolt - dt * 2.2); if (this.things.ride && this.things.view(C, t, dt)) this.cam.on = false; else if (!D.on && (S === RUN || this.inside || this.s === 'd')) this.shoulder(dt, C); else this.cam.on = false;
      { const W = P.whip, k = Math.exp(-dt * 9), j = P.jolt * P.jolt; p.yaw += W.y * dt; p.pitch = clamp(p.pitch + W.p * dt, -1.35, 1.45); W.y *= k; W.p *= k; P.tip += (W.r * .11 - P.tip) * (1 - Math.exp(-dt * 16)); W.r *= Math.exp(-dt * 6); C.rotation.x += Math.sin(t * 17) * .006 * j; C.rotation.z += P.tip * (S === RUN ? .4 : 1) + Math.sin(t * 13 + 1) * .008 * j; }
    }
    this.finale(C); C.updateMatrixWorld(); U.uCam.value.copy(C.position); P.sun.follow(C.position.x, C.position.z);
    const A = P.arms; if (A) try { const had = A.load; A.update(dt, C, P.drawn && free && S === HIT && !D.on, p.speed, p.bob, dy, dp, P.mag === 0); if (P.loading && A.load <= 0) { P.loading = false; if (had > 0 && P.drawn && A.k > .9) { P.mag = MAG; } } } catch (e) { P.fail('arms', e); }
    if (P.trigger) { P.trigger = false; if (free && P.drawn && S === HIT && !D.on) this.shoot(t); } this.shop.step(); if (this.s === 'd') this.lie(dt, now); if (this.voidAt && now > this.voidAt) { this.voidAt = 0; if (T.mode !== RING) this.s = 'o'; }
    if (start) this.live(t, dt, p, D); if (now > this.seekAt) { this.seekAt = now + .12; if (!this.busy) this.can = free || this.inside && start ? this.seek(t) : null; }
  }
  /** Seconds between the end and the result. The last one caught gets a shot of their own. */
  tail() { return this.over.f[1] === 2 ? 4 : 2.4; }
  /** Slowly round whoever fell last, the same for everybody. */
  finale(C) {
    if (this.over?.f[1] !== 2) return; const s = this.seats.filter((q) => q.side === RUN).sort((a, b) => (this.body(b)?.downAt || 0) - (this.body(a)?.downAt || 0))[0], b = s && this.body(s); if (!b) return;
    const x = b === this.me ? this.play.player.x : b.px, z = b === this.me ? this.play.player.z : b.pz, u = clock() - this.over.at, y = groundY(x, z), a = b.yaw + .9 + u * .22, r = 3.3 - .9 * smooth(u / 4), S = Math.sin(a), K = Math.cos(a), d = r * Math.max(.35, this.play.ctx.collide.sweep(x, z, x + S * r, z + K * r, .16));
    C.position.set(x + S * d, y + 1.25 - .5 * smooth(u / 4), z + K * d); C.lookAt(x, y + .35, z); this.cam.on = false;
  }
  /** Over the shoulder, never inside a wall. */
  shoulder(dt, C) {
    const p = this.play.player, c = this.cam, i = this.inside, far = i ? 3.6 : 2.8, off = .66 * clamp(innerWidth / innerHeight / 1.5, .3), s = Math.sin(p.yaw), k = Math.cos(p.yaw), h = p.y + (i?.type === 'plinth' ? 1.75 : this.s === 'd' ? .9 : 1.56), sx = p.x + k * off, sz = p.z - s * off, tilt = clamp(p.pitch, -1.1, .75), flat = Math.cos(tilt), col = this.play.ctx.collide; let d = 1; const ox = col.clear(sx, sz, .12) ? sx : p.x, oz = ox === sx ? sz : p.z; if (!i || i.type !== 'dump') d = col.sweep(ox, oz, ox + s * far * flat, oz + k * far * flat, .16); const want = Math.max(.45, far * d); c.r = !c.on || want < c.r ? want : c.r + (want - c.r) * (1 - Math.exp(-dt * 5)); c.on = true;
    const x = ox + s * c.r * flat, z = oz + k * c.r * flat, y = Math.max(h - Math.sin(tilt) * c.r + .16, groundY(x, z) + .25); C.position.set(x, y, z); C.rotation.set(tilt * .96, p.yaw, 0);
  }
  /** Out of it: over the shoulder of somebody who is not. */
  watch(dt, t) {
    const P = this.play, C = P.camera; let f = null; for (const own of [true, false]) { for (const s of this.seats) { const b = this.foes.get(s.id); if (b && !b.gone && b.s === 'h' && (!own || s.side === this.side)) { f = b; break; } } if (f) break; } if (!f) { this.me.s = this.s; if (!this.cam.on) this.shoulder(dt, C); return; } if (this.eyeOf !== f.id) { this.eyeOf = f.id; P.veil = 1; P.eye.set(f.px + Math.sin(f.yaw) * 3, f.py + 2.2, f.pz + Math.cos(f.yaw) * 3); } this.me.s = this.s; const q = this.p, E1 = P.eye; q.x = f.px + Math.sin(f.yaw) * 2.8; q.z = f.pz + Math.cos(f.yaw) * 2.8; P.ctx.collide.resolve(q, .3); const k = 1 - Math.exp(-dt * 3.5); E1.x += (q.x - E1.x) * k; E1.y += (f.py + 2.1 - E1.y) * k; E1.z += (q.z - E1.z) * k; C.position.copy(E1); C.lookAt(f.px, f.py + 1.35, f.pz); void t;
  }

  /** What the round does to you while you are in it. */
  live(t, dt, p, D) {
    const S = this.side, T = this.T, u = this.u; for (const [k, v] of this.cool) if (v < t) this.cool.delete(k);
    if (S === HIT) { if (T.mode === CHASE && u > T.head && this.paid < Math.floor((u - T.head) / 15)) { this.paid++; this.cash += 5; } return; }
    // How much people notice you. Whoever runs, pushes or steals stands out; among others who do the same as you it goes away.
    const I = this.inside, run = !D.on && p.speed > 3.1 && !I, O = this.O ||= { p: null }; O.p = p; O.run = run; O.fast = D.on && Math.abs(D.u) > 4; O.inside = !!I; O.hidden = this.hidden; O.calm = I ? (I.toy && !I.hide ? I.toy.calm ?? -.12 : -.12) : 0; O.away = this.away || this.s !== 'h' || this.card; O.mute = T.mode !== FIND || u < T.head; O.crowd = this.around(p.x, p.z, 3.4);
    const N = this.snitch, what = N.step(t, dt, O); if (what) this.told(what, N, t);
    if (T.mode === CHASE) { const n = Math.floor((u - T.head) / T.flash); if (u > T.head && n >= this.tipAt) { this.tipAt = n + 1; this.cash += T.pay; this.say(E.tip, r2(p.x), r2(p.z), 1); this.board.tell(`They saw where you are. $${T.pay}`); this.play.sound.thing('look'); } const o = this.spots.outs[0], from = T.time + T.head - T.stay; if (o) { if (!this.outside && u > from - T.notice) { this.outside = true; this.board.tell('A cab is coming for you'); this.play.sound.thing('open'); } o.on = u > from; } }
  }
  /** Whether nothing stands between two places. */
  sight = (x0, z0, x1, z1) => this.play.ctx.collide.sweep(x0, z0, x1, z1, .06) > .97;
  /** Somebody in the street takes out a phone, or puts it away again (snitch.js). */
  told(what, N, t) {
    const S = this.play.sound, C = N.call || N.last, w = C.w; if (what === 'call') { if (!this.folk.bend(w, 'call', t, C.x, C.z)) { N.call = null; return; } this.say(E.call, w.no, r2(C.x), r2(C.z)); this.play.setMark(4, w.x, w.z, w, RED, SNITCH.call + .2); S.mark(this.play.side(w.x, w.z)); this.board.tell(touch ? 'Somebody is calling. Get out of sight or pay' : 'Somebody is calling. Get out of sight, or go up and pay', 3.4); return; }
    this.play.setMark(4, 0, 0, null, RED, -1);
    if (what === 'told') { const a = Math.random() * 7, d = Math.sqrt(Math.random()) * SNITCH.spread; this.say(E.tip, r2(C.x + Math.cos(a) * d), r2(C.z + Math.sin(a) * d), 0); this.board.tell('Someone snitched on you'); S.thing('look'); return; }
    if (what === 'lost' || what === 'paid') { this.folk.bend(w, 'quiet', t, C.x, C.z); this.say(E.hush, w.no); } this.board.tell(what === 'paid' ? 'Says nothing' : what === 'lost' ? 'They lost sight of you' : 'The call was cut off'); if (what !== 'paid') S.thing('done');
  }
  get hidden() { return this.inside?.type === 'dump' || !!this.inside?.hide; }
  /** The bodies that f is after. */
  quarryFor(f) { const L = []; for (const s of this.seats || []) { const b = this.body(s); if (b && b !== f && this.stateOf(s) === 'h' && (this.T.mode === RING || s.side !== f?.side)) L.push(b); } return L; }
  kindOf(i) { return kindOf(i); }
  get heat() { return this.snitch.heat; }
  set heat(v) { this.snitch.set(v); }
  around(x, z, r) { let n = 0; for (const w of this.play.walkers) if (w.x !== undefined && Math.hypot(w.x - x, w.z - z) < r) n++; return n; }

  /** The street looks at the screens, and whoever does not stands out. */
  crowdActs(t) {
    const guns = this.gunList ||= []; guns.length = 0; const p = this.play.player; if (this.side === HIT && this.play.drawn && this.s === 'h') guns.push({ x: p.x, z: p.z, yaw: p.yaw }); for (const f of this.foes.values()) if (f.drawn && f.s === 'h' && !f.car) guns.push({ x: f.px, z: f.pz, yaw: f.yaw });
    const m = this.folk.update(t, guns, this.R[0], this.D.t, this.looks); if (m && this.moment?.at !== m.at) { this.moment = { at: m.at, pose: m.pose, did: false, over: false }; const x = p.x < 0 ? -11 : 10; this.screens.show(t, 6.5, null, x, p.z + 14); if (!this.card) this.play.sound.thing('look'); }
    const M = this.moment; if (!M || M.over) return; const u = t - M.at; if (u > MOMENT.warn + MOMENT.ask) { M.over = true; if (!M.did && this.side === RUN && this.s === 'h' && !this.inside && !this.play.wheel.on && !this.card && this.around(p.x, p.z, 11) > 2) { this.heat = clamp(this.heat + .42); this.board.tell('You were the only one'); this.play.sound.thing('no'); } }
    for (const f of this.foes.values()) if (f.side === RUN && f.s === 'h' && f.heat > .55 && !f.car && t > (f.pointAt || 0)) this.point(f, f.px, f.pz, t); if (this.side === RUN && this.s === 'h' && this.heat > .55 && !this.play.wheel.on && t > this.pointAt) this.point(this, p.x, p.z, t);
  }
  point(o, x, z, t) { o.pointAt = t + 1.9; const w = this.folk.witness(x, z, 9); if (w) this.folk.bend(w, 'point', t, x, z); }

  // ───────────────────────── what the hand could do here ─────────────────────────
  seek(t) {
    const P = this.play, p = P.player, S = this.side, T = this.T, x = p.x, z = p.z, run = S === RUN; if (P.wheel.on) return null; const at = (label, fn, o = {}) => ({ label, run: fn, sec: 0, price: 0, ...o });
    const I = this.inside; if (I) { if (I.toy) return I.toy.riding(I, at, t); if (I.type === 'plinth' && this.nodBy > clock()) return at('Nod', () => { this.nodBy = 0; this.pose('a_statueNod', t); this.say(E.coined, I.id); this.cash += 2; P.sound.thing('coin'); }, { left: () => (this.nodBy - clock()) / 1.6 }); return at(I.type === 'dump' ? 'Get out' : 'Step down', () => this.out(t)); }
    if (run && this.moment && !this.moment.did && !this.moment.over) { const M = this.moment, u = t - M.at; if (u > MOMENT.warn * .5 && u < MOMENT.warn + MOMENT.ask) return at(ACT[M.pose], () => { M.did = true; this.pose(POSES[M.pose], this.t); this.poseEnd = this.t + MOMENT.hold; this.heat = clamp(this.heat - .25); P.sound.thing('done'); }, { left: () => 1 - (this.t - M.at - MOMENT.warn * .5) / (MOMENT.warn * .5 + MOMENT.ask) }); }
    { const C = run && this.snitch.call; if (C && Math.hypot(C.w.x - x, C.w.z - z) < 2.3) return at('Keep quiet', () => { if (this.snitch.call !== C || !this.pay(PRICE.hush)) return; this.snitch.hush(); this.told('paid', this.snitch, this.t); }, { price: PRICE.hush }); }
    for (const s of this.seats) if (s.side === S && s.id !== P.id) { const f = this.foes.get(s.id); if (f && f.s === 'd' && Math.hypot(f.px - x, f.pz - z) < 1.7) return at('Help up', () => {}, { sec: HELP, pose: 'c_pickUp', near: f }); }
    if (run) { const a = this.steal(x, z, at); if (a) return a; }
    const L = this.spots; if (run) { for (const o of L.jobs) if (!this.done.has(o.no) && this.done.size < T.jobs && Math.hypot(o.x - x, o.z - z) < o.r) { const J = JOBS[o.job]; return at(J.name, () => this.errand(o, t), { sec: J.sec, pose: J.pose, spot: o }); } for (const o of L.outs) if (o.on && Math.hypot(o.x - x, o.z - z) < o.r) return at(o.kind === 'cab' ? 'Get in' : 'Go down', () => this.gone(o), { sec: 1.1, spot: o }); }
    let best = null, d0 = 9; for (const o of L.list) { if (o.taken || o.type === 'job') continue; let d = Math.hypot(o.x - x, o.z - z); if (d >= o.r) continue; if (o.type === 'drop') d *= .3; if (d < d0 && !this.cool.has(o.id)) { const a = this.use(o, at, run, t); if (a) { best = a; d0 = d; } } } if (best) return best;
    if (!P.drawn) { // people: from behind, and close
      let w = null, near = 1.25; for (const q of P.walkers) { if (q.x === undefined || q.no >= 5000 || q.robbed === this.R[0] || this.folk.bent.has(q)) continue; const dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz); if (d > near || d < .2) continue; const face = q.body?.face ?? 0, behind = -(Math.sin(face) * -dx + Math.cos(face) * -dz) / d, ahead = (dx * -Math.sin(p.yaw) + dz * -Math.cos(p.yaw)) / d; if (behind > .35 && ahead > .3) { near = d; w = q; } }
      if (run) for (const s of this.seats) if (s.side === HIT) { const f = this.foes.get(s.id); if (!f || f.s !== 'h' || f.car || this.cool.has('m' + s.i) || this.cool.has('g' + s.i)) continue; const dx = f.px - x, dz = f.pz - z, d = Math.hypot(dx, dz), fx = -Math.sin(f.yaw), fz = -Math.cos(f.yaw); if (d < 1.35 && (fx * dx + fz * dz) / d > .4) return at('Take the magazine', () => { this.cool.set('m' + s.i, this.t + 25); this.say(E.mag, s.i); this.cash += 25; this.pose('grab', this.t); P.sound.thing('cash'); this.board.tell('Magazine taken. $25'); }); }
      if (w && run) return at('Take the wallet', () => { w.robbed = this.R[0]; const n = 8 + (w.no * 7 % 18); this.cash += n; this.heat = clamp(this.heat + .18); this.pose('grab', this.t); this.folk.bend(w, 'lifted', this.t, x, z); this.say(E.lift, w.no, r2(x), r2(z)); P.sound.thing('cash'); this.board.tell(`$${n}`, 1.4); this.shoutAt = { w, t: this.t + 3.4 }; });
    }
    return this.things.hand(at);
  }
  /** The gun of a hitman who has his back to you, and it on his hip. */
  steal(x, z, at) {
    if (this.T.mode === RING || this.u < this.T.head + 2) return null; for (const s of this.seats) if (s.side === HIT) { const f = this.foes.get(s.id); if (!f || f.s !== 'h' || f.car || f.drawn || this.cool.has('g' + s.i)) continue; const dx = f.px - x, dz = f.pz - z, d = Math.hypot(dx, dz); if (d < GUN.reach && (-Math.sin(f.yaw) * dx - Math.cos(f.yaw) * dz) / d > .35) return at('Take the gun', () => { this.cool.set('g' + s.i, this.t + 1.5); this.graspAt = clock() + 1.4; this.say(E.grab, s.i); this.pose('grab', this.t); this.poseEnd = this.t + .8; }, { icon: 'gun' }); } return null;
  }
  /** Somebody (seat j) has a hand on my gun. Mine is the word that counts, so two hands never get the same one. */
  grabbed(j, f) {
    const P = this.play, me = this.seat, s = this.seats[j]; if (this.side !== HIT || this.T.mode === RING || this.s !== 'h' || this.over || this.card || P.drawn || P.wheel.on || this.inside || clock() < this.calmTill || s.side !== RUN) return; const a = [me.i, j, me.n + 1, s.n + 1, P.mag, this.bag.mags, r2(P.player.x), r2(P.player.z)]; this.say(E.flip, ...a); this.flip(a, this.t); P.notice(f.px, f.pz, 1, 1.4);
  }
  /** The gun goes from seat i to seat j, and with it who hunts whom. a: [i, j, count of i, count of j, rounds, magazines, x, z]. */
  flip(a, T) {
    const [i, j, n, m, mag, mags, x, z] = a, A = this.seats[i], B = this.seats[j], P = this.play; if (!A || !B || n <= (A.gave || 0)) return; A.gave = n; if (B === this.seat) { P.mag = mag; this.bag.mags = Math.max(1, mags); } this.sit(i, RUN, n); this.sit(j, HIT, m);
    if (this.T.mode === FIND) this.T.time = Math.max(this.T.time, since(T, this.D.t) + GUN.left - this.T.head); for (const s of [A, B]) this.cool.set('g' + s.i, T + GUN.calm);
    const f = this.body(A); if (f) { this.folk.doubles(f.kind, f.hat, f.face, this.T.crowd, this.R[0] + i * 977 + n * 31, T, x, z, this.spots.mid, this.T.span); this.screens.show(this.t, 5, f); this.known.set(i, f === this.me ? [codeOf(f.kind), f.hat, f.face] : f.b20.slice(7, 10)); }
    this.folk.near(x, z, 10, (w) => this.folk.bend(w, 'look', T, x, z)); P.sound.thing('screens'); if (this.side === HIT) this.picture(this.quarry()); if (A !== this.seat && B !== this.seat) this.board.tell(`${this.name(B.id)} has the gun of ${this.name(A.id)}`, 3.4);
  }
  /** Seat i is on this side from now on; n counts how often that changed. */
  sit(i, side, n) {
    const s = this.seats[i]; if (!s || n <= s.n || side !== HIT && side !== RUN) return; s.n = n; s.side = side; const w = this.D.w[i]; w[1] = side; w[5] = n; const b = this.body(s); if (b) b.side = side; if (s !== this.seat) return;
    const P = this.play, now = clock(), k = Math.max(0, Math.floor((this.u - this.T.head) / (this.T.flash || 1))); this.side = side; this.graspAt = 0; P.drawn = P.trigger = P.picture = false; P.arms?.hide(); this.busy = this.can = null; this.shop.close(); this.snitch.reset(); this.cam.on = false; this.tipAt = k + 1; this.paid = Math.floor((this.u - this.T.head) / 15); P.jolt = 1; P.sound.smack('shove');
    if (side === HIT) { this.lockTill = now + GUN.head; this.calmTill = now + GUN.calm; P.shot1 = null; this.board.tell(`You have the gun. They get ${GUN.head} s`, 3.4); } else { this.rush = GUN.head; P.setMark(4, 0, 0, null, RED, -1); this.board.tell('Your gun is gone. Run', 3.4); }
  }
  /** Things of the street. */
  use(o, at, run, t) {
    if (o.toy) return P0(this, o, at, run, t); const P = this.play, S = P.sound, id = o.id, say1 = (w, sec) => { this.cool.set(id, this.t + sec); this.say(E.thing, id, w); }, pay = (n, fn) => () => { if (this.pay(n)) fn(); };
    switch (o.type) {
      case 'hole': return at('Climb down', () => { const q = this.spots.list[o.to]; say1(1, 14); this.cool.set(q.id, this.t + 14); this.lid(o, q); P.wheel.leave(true); P.player.place(q.x, q.z + .1, P.player.yaw); this.cam.on = false; P.veil = 1; this.stun = .35; if (run && this.around(o.x, o.z, 9) > 2) this.heat = clamp(this.heat + .15); this.me.trail.length = 0; }, { sec: .5 });
      case 'dump': if (run) return at('Climb in', () => { this.inside = o; o.at0 = this.t; this.flags |= F.hidden; P.player.vx = P.player.vz = P.player.speed = 0; P.player.place(o.x, o.z, P.player.yaw); this.say(E.thing, id, 8); S.thing('lid'); }, { sec: .4 }); return at('Look inside', () => { say1(2, 3); S.thing('lid'); this.board.tell(this.within(o) ? 'Somebody is in there' : 'Empty', 1.8); }, { sec: .5 });
      case 'valve': return at('Let the steam out', () => { say1(3, 40); this.spots.cloud(o.x + Math.sin(o.yaw) * 2.2, o.z + Math.cos(o.yaw) * 2.2, this.t, 11, 5.2); S.thing('steam'); }, { sec: .5, pose: 'c_pickUp' });
      case 'drop': return at('Take the envelope', () => { const n = 12 + (id * 11 % 22); this.cash += n; this.spots.gone(o); this.say(E.thing, id, 4); S.thing('cash'); this.board.tell(`$${n}`, 1.4); }, { sec: .35, pose: 'c_pickUp' });
      case 'food': return this.fast > 5 ? null : at('Coffee', pay(PRICE.food, () => { this.fast = 20; S.thing('gulp'); this.pose('checkBag', this.t); }), { price: PRICE.food });
      case 'seller': return at('See what he has', () => { this.shop.show(o); o.actor?.do('a_beckon', this.t, 1.6); });
      case 'plinth': if (o.statue) return run ? null : at('Toss a coin', pay(1, () => { say1(6, 4); this.nod(o, this.t); S.thing('coin'); }), { price: 1 }); if (run) return this.within(o) ? null : at('Be the statue', () => { this.inside = o; o.at0 = this.t; this.flags |= F.statue; P.player.vx = P.player.vz = P.player.speed = 0; P.player.x = o.x; P.player.z = o.z; this.turnTo = P.player.yaw + PI; this.say(E.thing, id, 7); S.thing('cloth'); }, { sec: .6 }); return this.within(o) ? at('Toss a coin', pay(1, () => { say1(6, 4); S.thing('coin'); }), { price: 1 }) : null;
      case 'scout': if (run) return at('Keep quiet', pay(PRICE.hush, () => { o.hush = this.t + 70; say1(9, 70); S.thing('cash'); this.board.tell('Says nothing for 70 s'); }), { price: PRICE.hush }); if (this.T.mode === RING) return null; return at('Ask the lookout', pay(PRICE.ask, () => { say1(10, 6); this.ask(o.actor, o.x, o.z, 34, o.hush > this.t); }), { price: PRICE.ask });
      case 'phone': if (run) return at('Send them away', pay(PRICE.lie, () => { this.cool.set(id, this.t + 25); const a = this.far(o); this.say(E.tip, a[0], a[1], 0); this.say(E.thing, id, 11); S.thing('ring'); this.pose('phoneCall', this.t); this.poseEnd = this.t + 2; this.board.tell('They go the wrong way'); }), { price: PRICE.lie, sec: 1.2, pose: 'phoneCall' }); return at('Buy a tip', pay(PRICE.tip, () => { this.cool.set(id, this.t + 18); S.thing('ring'); this.say(E.thing, id, 11); this.buyTip(); }), { price: PRICE.tip });
      case 'box': if (run) return at('Screens off', pay(PRICE.dark, () => { this.cool.set(id, this.t + 45); this.screens.black(this.t, 45); this.say(E.feed, -1, 45); S.thing('screens'); }), { price: PRICE.dark, sec: .6 }); return this.t < this.screens.dark ? null : at('Street camera', pay(PRICE.feed, () => { this.cool.set(id, this.t + 25); const q = this.pickOne(); if (!q) return; this.say(E.feed, q.i, 9); this.feed(q.i, 9); }), { price: PRICE.feed });
    }
    return null;
  }
  /** Who sits in it or stands on it. */
  within(o) { for (const f of this.foes.values()) if (f.s === 'h' && f.flags & (F.hidden | F.statue) && Math.hypot(f.px - o.x, f.pz - o.z) < 1.6) return f; return null; }
  pickOne() { const L = this.quarry().filter((s) => this.stateOf(s) === 'h'); return L.length ? L[Math.floor(Math.random() * L.length)] : null; }
  buyTip() { const q = this.pickOne(), f = q && this.foes.get(q.id); if (!f) return; const a = Math.random() * 7, d = f.flags & F.hidden ? 16 : 7; this.say(E.tip, r2(f.px + Math.cos(a) * d), r2(f.pz + Math.sin(a) * d), 2); this.tip(f.px + Math.cos(a) * d, f.pz + Math.sin(a) * d); }
  tip(x, z, exact) { this.play.setMark(4, x, z, null, RED, exact ? 6 : 12); this.play.sound.mark(this.play.side(x, z)); this.board.tell(exact ? 'Seen there' : 'A tip'); }
  far(o) { const L = this.spots.flat.filter((s) => Math.hypot(s[0] - o.x, s[1] - o.z) > 55 && Math.abs(s[1] - this.spots.mid) < this.T.span / 2), s = L[Math.floor(Math.random() * L.length)] || [0, o.z > 0 ? -90 : 90]; return [r2(s[0]), r2(s[1])]; }
  feed(i, sec) { const s = this.seats[i], f = s && this.body(s); if (!f) return; this.screens.show(this.t, sec, f); this.play.sound.thing('screens'); this.board.tell(f === this.me ? 'You are on the screens' : this.side === s.side ? `${this.name(s.id)} is on the screens` : 'Look at the screens'); }
  lid(a, b) { a.openAt = b.openAt = this.t; const S = this.play.sound, p = this.play.player; for (const o of [a, b]) S.thing('clang', Math.hypot(o.x - p.x, o.z - p.z), this.play.side(o.x, o.z)); }
  nod(o, t) { o.actor?.do('a_statueNod', t + .35 + (o.id % 5) * .12, 1.7); }
  out(t) {
    const o = this.inside, p = this.play.player; if (!o) return; if (o.toy) { this.things.leave(); return; } this.inside = null; this.flags &= ~(F.hidden | F.statue); this.nodBy = 0; this.cool.set(o.id, this.t + 2.5); if (o.type === 'dump') { this.play.sound.thing('lid'); this.say(E.thing, o.id, 8); } const s = o.type === 'plinth' ? Math.sin(p.yaw) : 0, k = o.type === 'plinth' ? Math.cos(p.yaw) : 0, q = this.p; q.x = o.x - s * .98; q.z = o.z - k * .98; if (o.type === 'plinth') this.play.ctx.collide.resolve(q, .34); p.place(q.x, q.z, p.yaw); this.pose('c_dustHands', t); this.poseEnd = t + 1.2;
  }
  pose(name, t) { this.me.setPose(POSE[name] ?? 0, r2(t)); this.poseEnd = 0; }
  pay(n) { if (this.cash < n) { this.play.sound.thing('no'); return false; } this.cash -= n; this.play.sound.thing('cash'); return true; }
  errand(o, t) {
    this.done.add(o.no); this.jobs++; this.mask |= 1 << o.no; this.cash += 15; this.spots.gone(o); this.play.sound.thing('done'); this.say(E.job, o.no); const left = this.T.jobs - this.done.size; this.board.tell(left > 0 ? `${left} more. $15` : 'Get out', 2.4); void t; this.check();
  }
  /** Enough errands done: the ways out open. */
  check() { if (this.outside || !this.T.jobs || this.done.size < this.T.jobs) return; this.outside = true; this.outAt = this.t; for (const o of this.spots.outs) o.on = true; this.play.sound.thing('open'); this.board.tell(this.side === RUN ? 'Get out' : 'They can leave now', 3); }
  gone(o) { this.away = true; this.s = 'e'; this.cash += 30; this.say(E.slip, o.id); this.play.sound.thing('open'); this.board.tell('You got away'); }

  /** The hand holds on: errands, helping up. */
  hold(t, dt) {
    const B = this.busy, o = B.o, p = this.play.player; if (!p.held.has('press') || this.s !== 'h' || this.over) { this.pose('', t); return false; } if (o.near && (o.near.s !== 'd' || Math.hypot(o.near.px - p.x, o.near.pz - p.z) > 2)) { this.pose('', t); return false; } B.k += dt / o.sec; if (B.k < 1) return true; this.busy = null; this.can = null; if (POSE[o.pose] === this.me.pose) this.poseEnd = t + .25; o.run(); return true;
  }
  change() { const K = KINDS(), i = Math.floor(Math.random() * K.length), C = mine(), hat = Math.random() < .4 && fits(K[i], C.hat) ? C.hat : 0; this.wear(i, hat, 0); this.play.sound.thing('cloth'); this.board.tell('New clothes'); }
  puton(rack, i) { const b = this.me; this.wear(codeOf(b.kind), rack === 'hat' ? i : b.hat, rack === 'face' ? i : b.face); }
  wear(look, hat, face) { this.me.wear(look, hat, face); this.look = look; const p = this.play.player, t = this.t; this.say(E.swap, this.seat.i, look, hat, face); if (this.side === RUN || this.T.mode === RING) this.folk.doubles(this.me.kind, hat, face, 8, this.R[0] + diceOf(look) * 17 + 3, t, p.x, p.z, this.spots.mid, this.T.span); }

  // ───────────────────────── buttons ─────────────────────────
  act(name, down) {
    const P = this.play, D = P.wheel, S = this.side; if (this.phase !== 'play') { if (name === 'sound' && down) this.board.tell(P.sound.toggle() ? 'Sound on' : 'Sound off', 1.4); return; }
    if (name === 'picture') { P.picture = down; if (down) { P.sound.paper(); if (S === HIT && this.T.mode !== RING && this.s === 'h' && !D.on && !this.card) this.showAround(); } return; } if (!down) return;
    if (name === 'view') { if (D.on) D.swap(); return; } if (name === 'sound') { this.board.tell(P.sound.toggle() ? 'Sound on' : 'Sound off', 1.4); return; } if (this.s !== 'h' || this.over || this.card && S === HIT) return;
    if (this.shop.open) { if (name === 'press' || name === 'fire') { this.shop.buy(); this.pressed = clock(); } return; }
    if (name === 'press') { const o = this.can; if (!o || D.on) return; this.pressed = clock(); if (o.price > this.cash) { P.sound.thing('no'); return; } if (o.sec) { this.busy = { o, k: 0 }; if (o.pose) this.pose(o.pose, this.t); if (o.spot) this.turnTo = Math.atan2(P.player.x - (o.spot.bx ?? o.spot.x), P.player.z - (o.spot.bz ?? o.spot.z)); } else { this.can = null; o.run(); this.seekAt = clock() + .25; } return; }
    if (name === 'car') { if (clock() - (this.pressed || 0) < .05 || this.inside || this.shop.open) return; if (D.on) { if (D.phase >= 1) D.leave(); } else if (D.enter(D.near(this.t))) { P.drawn = P.trigger = false; P.arms?.hide(); } return; }
    if (D.on) return; if (name === 'use') { this.cracker(); return; } if (name === 'mark') { if (touch && this.bag.crack) this.cracker(); else if (this.T.mode !== RING) P.pointOut(); return; }
    if (S === HIT) { if (name === 'draw') { if (clock() < this.lockTill) { P.sound.thing('no'); return; } P.drawn = !P.drawn; P.sound.draw(P.drawn); } else if (name === 'fire' && P.drawn) P.trigger = true; else if (name === 'reload' && P.drawn) this.reload(); } else if (name === 'fire' && !this.inside && !this.busy) this.shove();
  }
  reload() { const P = this.play; if (P.mag >= MAG || P.arms?.load > 0) return; if (this.bag.mags <= 0) { P.sound.dry(); this.board.tell('No magazines left'); return; } this.bag.mags--; P.reload(); }
  cracker() { if (!this.bag.crack || this.inside) return; this.bag.crack--; const p = this.play.player, C = this.play.ctx.collide, k = C.sweep(p.x, p.z, p.x - Math.sin(p.yaw) * 9, p.z - Math.cos(p.yaw) * 9, .2), x = r2(p.x - Math.sin(p.yaw) * 9 * k), z = r2(p.z - Math.cos(p.yaw) * 9 * k), at = r2(this.t + 3.2); this.say(E.crack, x, z, at); this.cracks.push({ x, z, at, n: 0 }); this.pose('a_toss', this.t); this.play.sound.draw(false); this.board.tell('3 seconds', 1.6); }
  /** Both hands against whoever stands before you. */
  shove() {
    if (this.t - this.shoved < 1.6) return; const P = this.play, p = P.player, fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw); this.shoved = this.t; this.pose('c_shove', this.t); this.turnTo = p.yaw; let foe = null, w = null, d0 = 1.75; const test = (x, z) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); return d < d0 && d > .1 && (dx * fx + dz * fz) / d > .35 ? d : 0; };
    for (const s of this.seats) if (s.id !== P.id) { const f = this.foes.get(s.id), d = f && f.s === 'h' && !f.car ? test(f.px, f.pz) : 0; if (d) { foe = s; d0 = d; } } if (!foe) for (const q of P.walkers) { const d = q.x !== undefined && !this.folk.bent.has(q) ? test(q.x, q.z) : 0; if (d) { w = q; d0 = d; } }
    if (!foe && !w) return; this.heat = clamp(this.heat + (foe ? .12 : .22)); P.sound.smack('shove'); this.say(E.shove, foe ? foe.i : -1, w?.no ?? -1, r2(p.x), r2(p.z)); if (w) this.folk.bend(w, 'shout', this.t, p.x, p.z);
  }
  /** Hold up the picture: whoever stands before you says whether they saw that face. */
  showAround() {
    if (this.t - this.askAt < 1.6) return; const p = this.play.player, fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw); let w = null, top = .2; this.folk.near(p.x, p.z, 4.6, (q, d) => { if (d < .4 || q.no === undefined || this.folk.bent.has(q)) return; const k = ((q.x - p.x) * fx + (q.z - p.z) * fz) / d - d * .12; if (k > top) { top = k; w = q; } }); if (!w) return; this.askAt = this.t; this.ask(w, p.x, p.z, 17, false);
  }
  /** w points where one of them went, if he came past here. */
  ask(w, x, z, reach, silent) {
    let best = null; if (!silent) for (const s of this.quarry()) { const f = this.foes.get(s.id); if (!f || f.s !== 'h') continue; for (let i = f.trail.length - 1; i >= 0; i--) { const q = f.trail[i], ago = this.t - q[0]; if (ago > 50 || ago < 0) break; if (q[3] & F.hidden) continue; if (Math.hypot(q[1] - w.x, q[2] - w.z) < reach) { if (!best || ago < best.ago) { const n = f.trail[Math.min(f.trail.length - 1, i + 5)]; best = { ago, x: n[1], z: n[2] }; } break; } } }
    const seen = !!best, tx = seen ? best.x : x, tz = seen ? best.z : z; this.answer(w, seen, tx, tz); this.say(E.ask, w.no ?? -1, r2(tx), r2(tz), seen ? 1 : 0); this.reply = { at: clock() + 1.1, s: seen ? (best.ago < 4 ? 'Just now, that way' : `${Math.round(best.ago)} s ago, that way`) : 'Saw nobody', seen, x: tx, z: tz };
  }
  answer(w, seen, x, z) { if (w.spot) { w.face = Math.atan2(x - w.x, z - w.z); w.faceTill = this.t + 2.6; w.do(seen ? 'point' : 'shrug', this.t, 2); return; } this.folk.bend(w, seen ? 'answer' : 'no', this.t, x, z); }

  // ───────────────────────── the shot ─────────────────────────
  shoot(t) {
    const P = this.play, A = P.arms, now = clock(), p = P.player; if (!A || !A.ready || now - P.lastShot < .20) return; if (P.mag <= 0) { P.sound.dry(); this.reload(); return; } P.mag--; P.lastShot = now; A.fire(); P.sound.shot(0, 0, true); P.jolt = Math.max(P.jolt, .5); p.pitch = Math.min(1.45, p.pitch + .006 + Math.random() * .004);
    const c = P.camera, d = c.getWorldDirection(P.dir), R = P.ray, sp = p.speed > .5 ? .004 + p.speed * .0035 : .0012, a = Math.random() * 7, q = Math.random() * sp, y = p.yaw; R.x = c.position.x; R.y = c.position.y; R.z = c.position.z; R.dx = d.x + Math.cos(y) * Math.cos(a) * q; R.dy = d.y + Math.sin(a) * q; R.dz = d.z - Math.sin(y) * Math.cos(a) * q; const l = Math.hypot(R.dx, R.dy, R.dz); R.dx /= l; R.dy /= l; R.dz /= l;
    let far = P.wall(R), w = null, foe = null; for (const o of this.all) { if (o.friend || o.self) continue; const u = P.body(o, R, t); if (u >= 0 && u < far) { far = u; w = o; } } for (const s of this.seats) { const f = this.foes.get(s.id); if (!f || f.s !== 'h' || f.flags & F.hidden || s.side === HIT && this.T.mode !== RING) continue; const u = this.strikes(f, R); if (u >= 0 && u < far) { far = u; foe = s; w = null; } }
    const D = Math.min(far, 90), x = R.x + R.dx * D, yy = R.y + R.dy * D, z = R.z + R.dz * D, m = A.muzzle(), no = w ? w.no ?? -2 : -1; this.say(E.shot, r2(m.x), r2(m.y), r2(m.z), r2(x), r2(yy), r2(z), foe ? foe.i : -1, no); this.noise(p.x, p.z, t); if (P.street) { P.street.shot(m.x, m.y, m.z, x, yy, z, true); if (!w && !foe && far < 90) P.street.chips(x, yy, z); const s = Math.sin(y), k = Math.cos(y); P.street.shells.add(m.x + s * .12 + k * .02, m.y + .01, m.z + k * .12 - s * .02, k * 1.4, 1.8, -s * 1.4, 6); }
    if (foe) { const f = this.foes.get(foe.id), prey = this.T.mode !== RING || this.quarry()[0] === foe; f.fell = 0; P.sound.hit(); if (!prey) this.wrong(true); } else if (w && !String(w.person).startsWith('raccoon')) { if (w.no !== undefined) this.folk.bend(w, 'fell', t, p.x, p.z); else w.down = t; this.wrong(); }
  }
  /** Metres to another player along R, or -1. A car stops nothing. */
  strikes(f, R) { const up = f.flags & F.statue ? .38 : 0, rad = f.car ? .85 : .33, dx = f.px - R.x, dz = f.pz - R.z, h = R.dx * R.dx + R.dz * R.dz, u = (dx * R.dx + dz * R.dz) / h; if (h < 1e-6 || u < 0) return -1; const ex = dx - R.dx * u, ez = dz - R.dz * u, off = ex * ex + ez * ez; if (off > rad * rad) return -1; const y = R.y + R.dy * u - f.py - up; return y > (f.car ? .5 : -.05) && y < (f.car ? 1.7 : 1.9) ? u : -1; }
  wrong(other = false) { this.wrongs++; const P = this.play; this.cash = Math.max(0, this.cash - 20); if (this.T.mode === RING) { this.got = Math.max(0, this.got - 1); this.board.tell(other ? 'Not your picture' : 'Wrong person', 2.6); return; } const n = WRONG - this.wrongs; this.board.tell(n > 0 ? `Wrong person. ${n} more and it is over` : 'Contract void', 3); if (n <= 0) { P.drawn = false; this.voidAt = clock() + 1.5; } }
  noise(x, z, t) { this.folk.bang(x, z, t); this.play.beasts?.bang(x, z); }
  /** Hit by the player in this seat. */
  hurt(by, x, z) {
    const P = this.play, now = clock(); if (this.s !== 'h' || this.over || now - this.hurtAt < .5 || this.away) return; this.hurtAt = now; P.pain = 1; P.jolt = 1.2; P.sound.hit(); P.notice(x, z, 1, 1.4); if (this.inside) this.out(this.t); this.shop.close(); this.busy = null; if (this.bag.vest) { this.bag.vest = false; this.board.tell('The vest held'); this.say(E.hit, by, this.hp, 1); return; } this.hp--; this.heat = 1; if (this.hp > 0) { this.rush = 2.5; this.say(E.hit, by, this.hp, 0); this.board.tell(this.hp === 1 ? 'One more and you are out' : `${this.hp} left`); return; }
    P.wheel.leave(true); this.say(E.down, by); P.drawn = false; this.downAt = now; this.help = 0; const mates = this.seats.some((s) => s.side === this.side && s.id !== P.id && this.stateOf(s) === 'h'); this.s = 'd'; this.last1 = this.T.mode !== RING && !mates; if (this.T.mode === RING) this.board.tell('Hit. New clothes, new place'); else this.board.tell(mates ? 'Somebody can help you up' : 'Caught');
  }
  lie(dt, now) {
    const T = this.T, P = this.play; if (T.mode === RING) { if (now - this.downAt > 3.6) P.dark = 1; if (now - this.downAt > 4.6) this.anew(); return; } if (this.last1) { if (now - this.downAt > 2.2 && !this.over) this.s = 'o'; return; }
    let by = false; for (const s of this.seats) if (s.side === this.side && s.id !== P.id) { const f = this.foes.get(s.id); if (f && f.s === 'h' && POSES[f.pose] === 'c_pickUp' && Math.hypot(f.px - P.player.x, f.pz - P.player.z) < 2.1) by = true; } this.help = clamp(this.help + (by ? dt / HELP : -dt * .4)); if (this.help >= 1) { this.s = 'h'; this.hp = 1; this.hurtAt = now + 1.5; this.help = 0; this.board.tell('Up again'); P.sound.thing('done'); return; } const left = this.seats.some((s) => s.side === this.side && s.id !== P.id && this.stateOf(s) === 'h'); if (now - this.downAt > LIE || !left) { this.s = 'o'; this.board.tell('Out for this round'); }
  }
  /** In the ring nobody is out: somewhere else, as somebody else. */
  anew() { const P = this.play, p = P.player, K = KINDS(), q = this.spots.flat.filter((s) => Math.abs(s[1] - this.spots.mid) < this.T.span / 2 && !isRoad(s[0], s[1]) && [...this.foes.values()].every((f) => Math.hypot(f.px - s[0], f.pz - s[1]) > 45)), s = q[Math.floor(Math.random() * q.length)] || [-11, this.spots.mid], C = mine(); this.s = 'h'; this.hp = 1; this.hurtAt = clock() + 1; P.mag = MAG; p.place(s[0], s[1], Math.random() * 6.28); this.me.trail.length = 0; const k = Math.floor(Math.random() * K.length); this.wear(k, Math.random() < .5 && fits(K[k], C.hat) ? C.hat : 0, 0); P.veil = 1; P.dark = 0; }

  // ───────────────────────── to and from the others ─────────────────────────
  say(code, ...n) { const P = this.play; P.events.push({ at: clock(), e: [++P.n, 'vs', code, r2(this.t), ...n] }); if (P.events.length > 8) P.events.shift(); P.sentAt = 0; }
  hear(t) {
    for (const [i, s] of this.seats.entries()) { const f = this.foes.get(s.id), g = f?.g0; if (!g?.e || !g.r || g.r[0] !== this.R[0] || g.r[1] !== this.R[1]) continue; for (const e of g.e) { if (e[0] <= f.heard) continue; f.heard = e[0]; if (Math.abs(since(t, e[1] === 'vs' ? e[3] : e[2])) > 7) continue; if (e[1] === 'mrk') { if (s.side === this.side) { f.points = clock(); this.play.setMark(Math.min(3, i), e[3], e[4], e[5] ? this.play.nearest(e[3], e[4], 2.2) : null, this.play.colour(s.id), 10); this.play.sound.mark(this.play.side(e[3], e[4])); } continue; } if (e[1] !== 'vs') continue; try { this.heed(s, f, e[2], e.slice(4), e[3], t); } catch (x) { console.error(x); } } }
  }
  heed(s, f, code, a, T, t) {
    const P = this.play, S = P.sound, p = P.player, me = this.seat?.i ?? -1, d = Math.hypot(f.px - p.x, f.pz - p.z), pan = P.side(f.px, f.pz), other = s.side !== this.side, w = (no) => this.folk.by.get(no);
    switch (code) {
      case 5000: this.things.heard(f, a[0], a[1], a.slice(2), T); break;
      case E.shot: { f.shotAt = clock(); S.shot(d, pan); P.street?.shot(a[0], a[1], a[2], a[3], a[4], a[5]); this.noise(f.px, f.pz, T); if (a[7] >= 0 && w(a[7])) this.folk.bend(w(a[7]), 'fell', T, f.px, f.pz); if (a[6] === me) this.hurt(s.i, f.px, f.pz); else if (this.side === RUN && Math.hypot(a[3] - p.x, a[5] - p.z) < 3) { P.jolt = Math.max(P.jolt, .5); P.notice(f.px, f.pz, .8, 1); } break; }
      case E.hit: if (a[0] === me) { this.board.tell(a[2] ? 'A vest' : `Hit. ${a[1]} more`); S.smack('punch', 0, .5); } break;
      case E.down: if (a[0] === me) { const prey = this.T.mode !== RING || this.quarry()[0] === s; if (prey) { this.got++; this.cash += 30; this.board.tell(`${this.name(s.id)} is down. $30`, 3); S.thing('open'); } } else if (!other) this.board.tell(`${this.name(s.id)} is down`); break;
      case E.thing: this.happen(s, f, a[0], a[1], T, d, pan); break;
      case E.lift: { const q = w(a[0]); if (q) { q.robbed = this.R[0]; this.folk.bend(q, 'lifted', T, a[1], a[2]); this.later = { q, x: a[1], z: a[2], at: T + 3.4 }; } break; }
      case E.crack: this.cracks.push({ x: a[0], z: a[1], at: a[2], n: 0 }); break;
      case E.tip: if (this.side === HIT && this.T.mode !== RING) this.tip(a[0], a[1], a[2] === 1); break;
      case E.call: if (w(a[0])) this.folk.bend(w(a[0]), 'call', T, a[1], a[2]); break;
      case E.hush: if (w(a[0])) this.folk.bend(w(a[0]), 'quiet', T, f.px, f.pz); break;
      case E.feed: if (a[0] < 0) { this.screens.black(t, a[1]); S.thing('screens', 6); } else this.feed(a[0], a[1]); break;
      case E.job: this.done.add(a[0]); this.spots.jobs[a[0]] && this.spots.gone(this.spots.jobs[a[0]]); S.thing(other ? 'look' : 'done'); if (this.done.size < this.T.jobs) this.board.tell(other ? `An errand is done. ${this.T.jobs - this.done.size} left` : `${this.T.jobs - this.done.size} more`); this.check(); break;
      case E.shove: S.smack('shove', pan, 1 / (1 + d / 4)); if (a[0] === me) { P.jolt = 1; P.whip.r += pan > 0 ? -1.2 : 1.2; P.whip.p += .9; const dx = p.x - f.px, dz = p.z - f.pz, l = Math.hypot(dx, dz) || 1; p.vx += dx / l * 5; p.vz += dz / l * 5; this.stun = .8; P.drawn = false; } else if (a[1] >= 0 && w(a[1])) this.folk.bend(w(a[1]), 'shout', T, a[2], a[3]); break;
      case E.grab: if (a[0] === me) this.grabbed(s.i, f); break;
      case E.flip: this.flip(a, T); break;
      case E.mag: if (a[0] === me) { P.mag = 0; this.bag.mags = Math.max(0, this.bag.mags - 1); this.bareAt = clock() + 2.5; } break;
      case E.ask: { const q = w(a[0]); if (q) this.answer(q, !!a[3], a[1], a[2]); break; }
      case E.swap: { const q = this.seats[a[0]]; if (!q) break; f.wear(a[1], a[2], a[3]); if (q.side === RUN || this.T.mode === RING) this.folk.doubles(f.kind, a[2], a[3], 8, this.R[0] + diceOf(a[1]) * 17 + 3, T, f.px, f.pz, this.spots.mid, this.T.span); if (this.T.mode === RING && this.quarry()[0] === q) { this.known.set(q.i, a.slice(1, 4)); this.picture([q]); this.board.tell(touch ? 'New picture' : 'New picture. Tab: look'); } break; }
      case E.slip: this.board.tell(`${this.name(s.id)} got away`, 3); S.thing(other ? 'no' : 'open'); break;
      case E.end: if (this.keeper()) this.close([0, 9, 0]); break;
      case E.coined: break;
    }
  }
  /** Somebody else used one of the things in the street. */
  happen(s, f, id, what, T, d, pan) {
    const o = this.spots.list[id], S = this.play.sound; if (!o) return; const mineIn = this.inside === o;
    if (what === 1) { this.lid(o, this.spots.list[o.to]); this.cool.set(o.id, T + 14); this.cool.set(o.to, T + 14); f.trail.length = 0; } else if (what === 2) { S.thing('lid', d, pan); if (mineIn) { this.out(this.t); this.stun = 1.1; this.play.pain = .5; this.heat = 1; this.board.tell('Found you'); } }
    else if (what === 3) { this.spots.cloud(o.x + Math.sin(o.yaw) * 2.2, o.z + Math.cos(o.yaw) * 2.2, T, 11, 5.2); S.thing('steam', d, pan); this.cool.set(id, T + 40); } else if (what === 4) this.spots.gone(o); else if (what === 6) { S.thing('coin', d, pan); if (o.statue) this.nod(o, T); else if (mineIn) { this.nodBy = clock() + 1.6; this.seekAt = 0; S.thing('coin'); this.coin = true; } }
    else if (what === 8) S.thing('lid', d, pan); else if (what === 9) o.hush = T + 70; else if (what === 11) S.thing('ring', d, pan);
  }
  send() {
    const P = this.play, G = P.party; if (!G) return; const now = clock(), hot = P.events.length && now - P.events[P.events.length - 1].at < .4; if (now - P.sentAt < (hot ? .05 : .066)) return; const L = P.events; while (L.length && now - L[0].at > 6) L.shift(); const p = P.player, M = P.msg, g = M.g, C = mine(), b = this.me, k = this.line.kept, on = this.phase === 'play' && this.s === 'h', D = this.D;
    M.p[0] = r2(p.x); M.p[1] = r2(p.y); M.p[2] = r2(p.z); M.p[3] = r2(turn(0, this.side === RUN || this.inside ? b.yaw : p.yaw)); M.p[4] = on && p.speed > .3 && (!this.inside || this.inside.toy) ? Math.round(p.speed * 2) / 2 : 0; g.r = this.R || [1, Math.max(0, this.round)]; if (!this.R) g.r = null; g.k = 0; g.s = this.phase === 'line' ? 'y' : this.s === 'y' ? 'o' : this.s; g.d = P.drawn && on ? 1 : 0; g.v = 0; g.e = L.map((q) => q.e); g.w = []; g.c = on ? P.wheel.state() : null; { const y = on && this.things.state(); if (y) g.y = y; else delete g.y; }
    const v = this.phase === 'line' ? k : [codeOf(b.kind), b.hat, b.face]; g.q = { n: C.name, a: [C.wish, this.line.ready && this.phase === 'line' ? 1 : 0, k[0], k[1], k[2], this.total, this.wins, k[4]], b: [this.hp, Math.round(this.heat * 100), this.mask, b.pose, b.poseT, this.flags, this.score(this.phase === 'over'), v[0], v[1], v[2], this.wrongs, this.got, Math.round(this.help * 100)], d: D };
    const s = JSON.stringify(M); if (s === P.sent && now - P.sentAt < (G.eager ? .12 : 1)) return; P.sent = s; P.sentAt = now; try { G.send(JSON.parse(s)); } catch (e) { console.error(e); }
  }

  // ───────────────────────── the street, the ears, the glass ─────────────────────────
  scenery(t, dt) {
    const P = this.play, C = P.camera, all = this.all, S = P.street, on = this.phase === 'play', L = this.line; P.ctx.hazards.length = 0; P.wheel.hazards(); for (let i = 0; i < P.ticks.length; i++) try { P.ticks[i](t, dt, C); } catch (e) { console.error('Switched off: one part of the city.', e); P.ticks.splice(i--, 1); }
    if (P.happenings) try { P.happenings.armed = P.drawn; P.happenings.update(t, dt, C); } catch (e) { P.fail('happenings', e); } all.length = 0; { const gone = on ? null : L.gone(P.walkers, t); for (const w of P.walkers) if (!gone?.has(w)) all.push(w); }
    if (P.happenings) try { P.happenings.actors(t, (w) => { if (on) all.push(w); }); } catch (e) { P.fail('happenings', e); } if (P.ctx.traffic?.people) try { P.ctx.traffic.people(t, (w) => all.push(w)); } catch (e) { console.error(e); P.ctx.traffic.people = null; } P.honks(); P.wheel.people((w) => all.push(w));
    if (on) { for (const a of this.spots.actors) all.push(a); for (const s of this.seats) { const f = this.foes.get(s.id); if (f && !f.gone) all.push(f); } if ((this.side === RUN || this.inside) && this.s !== 'o' && this.s !== 'e' && !P.wheel.on || this.s === 'd') all.push(this.me); this.after(t); } else for (const p of L.list) all.push(p.body); if (P.beasts) P.beasts.folk = all; P.all = all; if (on) { this.spots.update(t); this.things.update(t, dt); }
    try { P.crowd.draw(all, t, C); P.wear(all, t); } catch (e) { console.error(e); } if (on) this.things.after(t, dt); if (on) this.screens.step(t, dt, all, C);
    if (S) try { for (const w of all) if (w.holds) S.item(w, w.holds, t, C.position); S.end(dt); } catch (e) { P.fail('street', e); } P.first = P.crowd.frames < 2;
  }
  /** What was set going a moment ago. */
  after(t) {
    const P = this.play, p = P.player; for (let i = this.cracks.length - 1; i >= 0; i--) { const c = this.cracks[i], u = t - c.at; if (u < 0) continue; const n = Math.floor(u / .16); while (c.n <= n && c.n < 9) { const d = Math.hypot(c.x - p.x, c.z - p.z); P.sound.thing('cracker', d * .4, P.side(c.x, c.z)); if (c.n % 3 === 0) { P.sound.shot(d + 6, P.side(c.x, c.z)); this.noise(c.x, c.z, t); } const y = groundY(c.x, c.z) + .1; P.street?.shot(c.x + Math.sin(c.n * 2.4) * .5, y, c.z + Math.cos(c.n * 2.4) * .5, c.x + Math.sin(c.n * 2.4) * .8, y + .6, c.z + Math.cos(c.n * 2.4) * .8); P.street?.chips(c.x, y, c.z, 4); c.n++; } if (c.n >= 9) this.cracks.splice(i, 1); }
    for (const k of ['shoutAt', 'later']) { const q = this[k]; if (q && t > (q.t ?? q.at)) { this[k] = null; const w = q.w || q.q; this.folk.bend(w, 'shout', t, k === 'later' ? q.x : p.x, k === 'later' ? q.z : p.z); if (k === 'shoutAt' && Math.hypot(w.x - p.x, w.z - p.z) < 12) this.heat = clamp(this.heat + .32); } }
    if (this.nodBy && clock() > this.nodBy) { this.nodBy = 0; if (this.inside?.type === 'plinth') { this.pose('a_statueWake', t); this.heat = 1; this.board.tell('You did not nod'); this.wakeAt = clock() + .9; } } if (this.wakeAt && clock() > this.wakeAt) { this.wakeAt = 0; if (this.inside) this.out(t); } if (this.poseEnd && t > this.poseEnd) this.pose('', t);
    if (this.bareAt && clock() > this.bareAt) { this.bareAt = 0; this.board.tell('Your magazine is gone'); this.play.sound.dry(); } const A = this.reply; if (A && clock() > A.at) { this.reply = null; P.sound.answer(A.seen); this.board.tell(A.s, 2.8); }
    if (this.side !== RUN && this.T.mode === CHASE) { const o = this.spots.outs[0], from = this.T.time + this.T.head - this.T.stay; if (o && !o.on && this.u > from) { o.on = this.outside = true; this.outAt = t; this.board.tell('The cab is there', 3); P.sound.thing('open'); } }
  }
  ears(dt) { const P = this.play, o = P.air || (P.air = { room: 0, crowd: 0, tense: 0, near: 0, speed: 0, feet: false }), on = this.phase === 'play' && !this.over; let d = 99; if (on && this.side === RUN && this.s === 'h') for (const s of this.seats) if (s.side === HIT) { const f = this.foes.get(s.id); if (f?.s === 'h') d = Math.min(d, Math.hypot(f.px - P.player.x, f.pz - P.player.z)); } o.room = P.wheel.on ? .5 : this.hidden ? .7 : 0; o.crowd = .7; const left = this.T.time + this.T.head - this.u; o.tense = on ? clamp(this.side === RUN ? (40 - d) / 40 : (60 - left) / 70, .15, .9) : 0; o.near = on ? clamp((20 - d) / 18) : 0; o.speed = P.player.speed; o.feet = on && this.s === 'h' && !P.wheel.on && !this.inside; P.sound.frame(dt, o); }
  glass(dt) {
    const P = this.play, E1 = P.el, on = this.phase === 'play', hud = on && !this.over && !this.card, S = this.side, up = hud && this.s === 'h'; mark(E1.stick, 'idle', touch && up && !this.shop.open); P.glassEdges(dt, up, this.s === 'd' ? .55 - this.help * .4 : this.hidden ? .75 : 0); see(E1.dot, up && S === HIT && P.drawn && P.arms?.ready && P.player.speed < 3.4 ? .8 : 0);
    mark(E1.bars, 'on', on && (this.card || this.over?.f[1] === 2) || this.phase === 'over'); const show = hud && P.picture && !!this.seat; if (show && !this.shown) { const L = S === HIT ? this.quarry() : [this.seat], pics = this.picture(L), c = E1.pic.getContext('2d'); this.picI = ((this.picI ?? -1) + 1) % Math.max(1, pics.length); const o = pics[this.picI]; if (o) { c.drawImage(o.c, 0, 0); c.fillStyle = 'rgba(12,13,17,.72)'; c.fillRect(0, 356, 320, 44); c.fillStyle = PALE; c.font = '800 24px Overpass, Arial'; c.textAlign = 'center'; c.fillText(S === RUN ? 'Their picture of you' : o.name, 160, 387); } } this.shown = show; mark(E1.pic, 'on', show);
    if (touch) { const D = P.wheel, o = this.can, by = up && !P.drawn && !D.on && !o && !!D.near(this.t); mark(E1.padCar, 'on', up && (by || D.on)); pad(E1.padCar, D.on ? 'out' : 'drive', D.on ? 'Get out' : 'Drive'); mark(E1.padGun, 'lit', P.drawn); mark(E1.padHorn, 'on', up && D.on); mark(E1.padView, 'on', up && D.on); mark(E1.padGun, 'on', up && S === HIT && !D.on && !this.shop.open); mark(E1.padFire, 'on', up && !D.on && !this.shop.open && (S === HIT ? P.drawn : !this.inside)); pad(E1.padFire, S === HIT ? 'fire' : 'push', S === HIT ? 'Fire' : 'Push'); mark(E1.padPic, 'on', hud && !D.on); mark(E1.padMark, 'on', up && !D.on && (!!this.bag.crack || this.T.mode !== RING && this.seats.filter((s) => s.side === S).length > 1)); pad(E1.padMark, this.bag.crack ? 'crack' : 'point', this.bag.crack ? 'Throw' : 'Point'); mark(E1.padPress, 'on', up && !!o && !this.shop.open); pad(E1.padPress, this.inside ? 'out' : o?.icon || 'use', o?.sec ? 'Hold' : 'Use'); }
  }
  untag(T) { if (T.on) { T.on = false; T.e.style.display = 'none'; } }
  /** Marks on the glass: friends, errands, ways out, tips, and the names of things close by. */
  signs() {
    const L = this.tags, P = this.play, C = P.camera, p = P.player, W = innerWidth, H = innerHeight, v = this.v; let n = 0; const on = this.phase === 'play' && !this.card && !this.over && !!this.seat, now = clock();
    const put = (x, y, z, c, cls, word = '', edge = true, sign = '') => { if (n >= L.length) return; const T = L[n]; v.set(x, y, z); const d = Math.hypot(x - p.x, z - p.z); v.applyMatrix4(C.matrixWorldInverse); const back = v.z > -.1; if (back) { if (!edge) return; v.z = -Math.max(.1, Math.abs(v.z)); } v.applyMatrix4(C.projectionMatrix); let a = v.x, b = back ? -1 : v.y; const m = Math.max(Math.abs(a) / .92, b > 0 ? b / .72 : -b / .62); if (m > 1 || back) { if (!edge) return; const k = 1 / Math.max(m, .001); a *= k; b *= k; } n++;
      const px = Math.round((a * .5 + .5) * W * 2) / 2, py = Math.round((.5 - b * .5) * H * 2) / 2, s = word && d < 24 ? word : d > 6 && edge ? Math.round(d) + ' m' : word; set(T.i, sign); if (!T.on) { T.on = true; T.e.style.display = 'flex'; } if (T.x !== px || T.y !== py) { T.x = px; T.y = py; T.e.style.transform = `translate(${px}px,${py}px) translate(-50%,-100%)`; } if (T.c !== c) { T.c = c; T.e.style.setProperty('--c', c); } if (T.k !== cls) { T.k = cls; T.e.className = 'tag' + cls; } if (T.s !== s) { T.s = s; T.n.textContent = s; } };
    if (on) {
      if (this.T.mode !== RING) for (const s of this.seats) if (s.side === this.side && s.id !== P.id) { const f = this.foes.get(s.id); if (f && !f.gone && (f.s === 'h' || f.s === 'd')) put(f.px, f.py + (f.s === 'd' ? .9 : 2.02), f.pz, P.colour(s.id), f.s === 'd' ? ' need' : '', this.name(s.id)); }
      for (const m of P.marks) if (now < m.until) { if (m.w && m.w.x !== undefined) { m.x = m.w.x; m.z = m.w.z; } put(m.x, groundY(m.x, m.z) + 2.25, m.z, m.c, ' mark'); }
      if (this.side === RUN && this.s === 'h' && this.done.size < this.T.jobs) { const J = this.near ||= []; J.length = 0; for (const o of this.spots.jobs) if (!this.done.has(o.no)) J.push(o); J.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); for (let i = 0; i < Math.min(3, J.length); i++) put(J[i].x, J[i].y + 2.15, J[i].z, i ? 'rgba(245,239,226,.62)' : PALE, ' job', JOBS[J[i].job].name); }
      if (this.outside && (this.side === RUN || this.t - this.outAt > 10)) for (const o of this.spots.outs) put(o.x, o.y + 2.3, o.z, this.side === RUN ? TINT[RUN] : GOLD, ' exit', o.name);
      if (this.s === 'h' && !P.wheel.on && !this.inside) { let k = 0; for (const o of this.spots.list) { if (k >= 3 || o.taken || o.type === 'job' || !(NAMES[o.type] || o.toy) || o.who || o.untagged) continue; const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < 15 && d > o.r) { k++; put(o.bx ?? o.tx ?? o.x, o.y + (o.type === 'hole' || o.type === 'drop' ? .55 : 2.15), o.bz ?? o.tz ?? o.z, 'rgba(255,207,135,.85)', ' thing', NAMES[o.type] || o.toy.name, false, o.toy ? o.type : ''); } } }
    }
    for (let i = n; i < L.length; i++) this.untag(L[i]);
  }
}
