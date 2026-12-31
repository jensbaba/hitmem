// THE TABLE IN THE STREET. While you look at it you stand still, and the round goes on behind your back.
//
// On the left what helps for one round, below it three things to wear: those are yours for good, and you put them on at once.
import { rng } from '../kit.js';
import { GEAR, HIT, RING } from './rules.js';
import { RACKS, fits, mine, together } from './wear.js';
import { make, mark, say } from './board.js';
import { icon } from '../icons.js';

const $ = (id) => document.getElementById(id), touch = matchMedia('(pointer: coarse)').matches;
export class Shop {
  constructor(game) {
    this.g = game; this.box = $('vsShop'); this.list = $('vsShopList'); this.open = false; this.items = []; this.i = 0; this.at = 0;
    addEventListener('keydown', (e) => { if (!this.open || !game.play.player.on) return; const d = /^(ArrowDown|KeyS)$/.test(e.code) ? 1 : /^(ArrowUp|KeyW)$/.test(e.code) ? -1 : 0; if (d) { e.preventDefault(); this.pick(this.i + d); } else if (/^Digit[1-9]$/.test(e.code)) { const k = +e.code.slice(5) - 1; if (this.items[k]) { this.pick(k); this.buy(); } } else if (/^(KeyQ|KeyA|KeyD|Backspace)$/.test(e.code)) this.close(); });
    addEventListener('wheel', (e) => { if (this.open && Math.abs(e.deltaY) > 4 && performance.now() - this.at > 90) { this.at = performance.now(); this.pick(this.i + Math.sign(e.deltaY)); } }, { passive: true }); $('vsShopOut').addEventListener('click', () => this.close()); if (touch) say($('vsShopOut'), 'Leave');
  }
  /** What lies there: the same for everybody who asks at this table in this round. */
  stock(spot) {
    const g = this.g, C = mine(), q = rng((g.R[0] ^ (spot.id * 977 + 5)) >>> 0), L = GEAR.filter((x) => (!x.side || x.side === g.side) && !(g.T.mode === RING && x.key === 'photo')).map((x) => ({ gear: x, name: x.name, about: x.about, price: x.price })); const all = [];
    for (const rack of ['hat', 'face', 'glove', 'gun']) RACKS[rack].forEach((it, i) => { if (it.price && !(rack === 'hat' && !fits(g.me.person, i)) && !(rack === 'face' && !together(g.me.person, 0, i)[1])) all.push({ rack, i, name: it.name, about: 'Yours to keep', price: it.price }); });
    for (let n = 0; n < 3 && all.length; n++) { const k = all.splice(Math.floor(q() * all.length), 1)[0]; k.have = C.owns(k.rack, k.i); L.push(k); } return L;
  }
  show(spot) {
    this.spot = spot; this.items = this.stock(spot); this.open = true; this.list.replaceChildren(...this.items.map((o, i) => { const b = make('button'); b.type = 'button'; b.append(icon(o.gear ? (o.gear.key === 'photo' ? 'picture' : o.gear.key) : o.rack), make('b', '', o.name), make('span', '', o.about), make('i')); o.el = b; let lit = false; b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this.pick(i); }); b.addEventListener('pointerdown', () => { lit = this.i === i; }); b.addEventListener('click', (e) => { const sure = lit || !e.detail; this.pick(i); if (sure) this.buy(); }); return b; })); mark(this.box, 'on', true); this.i = -1; this.pick(0); this.paint();
  }
  close() { if (!this.open) return; this.open = false; mark(this.box, 'on', false); }
  pick(i) { const n = this.items.length; if (!n) return; i = (i + n) % n; if (i === this.i) return; this.i = i; this.items.forEach((o, k) => mark(o.el, 'lit', k === i)); this.items[i].el.scrollIntoView({ block: 'nearest' }); this.paint(); }
  full(o) { const B = this.g.bag; return o.gear ? o.gear.key === 'vest' ? B.vest : o.gear.key === 'crack' ? B.crack >= 3 : o.gear.key === 'mag' ? B.mags >= 4 : false : false; }
  paint() { const g = this.g; for (const [i, o] of this.items.entries()) { const on = o.have && mine()[o.rack] === o.i; say(o.el.lastChild, on ? 'On' : o.have ? 'Wear' : this.full(o) ? 'Full' : i === this.i && touch ? `Buy $${o.price}` : this.full(o) ? 'Full' : '$' + o.price); mark(o.el, 'poor', !o.have && o.price > g.cash || this.full(o)); } say($('vsShopCash'), '$' + g.cash); }
  buy() {
    const g = this.g, o = this.items[this.i], S = g.play.sound, B = g.bag; if (!o || this.full(o) || o.have && mine()[o.rack] === o.i) { S.thing('no'); return; } if (!o.have && !g.pay(o.price)) { this.paint(); return; }
    if (o.gear) { const k = o.gear.key; if (k === 'mag') B.mags++; else if (k === 'crack') B.crack += 2; else if (k === 'vest') B.vest = true; else if (k === 'photo') g.newPicture(); else if (k === 'clothes') { g.change(); this.close(); } }
    else { const C = mine(); if (!o.have) C.gain(o.rack, o.i); o.have = true; C[o.rack] = o.i; C.save(); if (o.rack === 'hat' || o.rack === 'face') g.puton(o.rack, o.i); g.play.dressHands?.(); S.thing('cloth'); } this.paint();
  }
  /** Somebody else stands between you and the table, or you were hit: that is that. */
  step() { if (this.open && (this.g.s !== 'h' || this.g.over || this.g.side === HIT && this.g.play.drawn)) this.close(); }
}
