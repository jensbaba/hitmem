// SIDE GOALS: three small things to get done in a round, for pocket money. Which three comes from the round's seed, so friends have the same ones;
// how far each has got is everybody's own. Also the corner of the glass that lists them, and the button for gestures.
import { rng } from '../kit.js';
import { pad } from '../icons.js';
import { GESTURES } from './fun.js';

export const DARE = { each: 15, all: 25 };
/** type: the thing it needs in the street; key: what has to happen there; n: how many times. */
export const POOL = [
  { type: 'ball', key: 'goal', name: 'Score a goal', n: 1 },
  { type: 'stars', key: 'got', name: 'Find 3 stars', n: 3 },
  { type: 'wheel', key: 'spin', name: 'Spin the wheel', n: 1 },
  { type: 'peels', key: 'trip', name: 'Trip somebody up', n: 1 },
  { type: 'gest', key: 'wave', name: 'Wave to 3 people', n: 3 },
  { type: 'gest', key: 'dance', name: 'Dance for a crowd', n: 1 },
  { type: 'stall', key: 'tip', name: 'Tip over the fruit', n: 1 },
  { type: 'feeder', key: 'throw', name: 'Feed the pigeons', n: 1 },
  { type: 'hydrant', key: 'open', name: 'Open a hydrant', n: 1 },
  { type: 'scooter', key: 'board', name: 'Ride a scooter', n: 1 },
  { type: 'cups', key: 'win', name: 'Find the pea', n: 1 },
  { type: 'music', key: 'in', name: 'Dance to the radio', n: 1 },
];
/** Three of those the street can offer, no two at the same thing. */
export function pick(seed, has) { const r = rng(seed ^ 0x5da7e), L = POOL.filter((d) => has(d.type)), out = []; while (out.length < 3 && L.length) { const d = L.splice(Math.floor(r() * L.length), 1)[0]; if (!out.some((q) => q.type === d.type)) out.push({ ...d, got: 0 }); } return out; }

const make = (tag, id, parent) => { const e = document.createElement(tag); if (id) e.id = id; parent.append(e); return e; };

export class Dares {
  constructor(things) { this.H = things; this.list = []; this.said = ''; this.open = false; this.shown = false; }
  get box() { if (this.el) return this.el; const hud = document.getElementById('hud'); this.el = make('div', 'dares', hud); this.button(hud); return this.el; }
  /** A thumb has no number keys: one button, and the gestures under it. */
  button(hud) {
    const b = this.pad = make('button', 'padEmote', hud), row = this.row = make('div', 'emotes', hud); b.type = 'button'; b.className = 'pad'; pad(b, 'gest', 'Gesture');
    const tap = (el, fn) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(); });
    tap(b, () => this.fold(!this.open)); GESTURES.forEach((g, k) => { const o = make('button', '', row); o.type = 'button'; o.textContent = g.name; tap(o, () => { this.fold(false); this.H.gesture(k); }); });
  }
  fold(open) { this.open = open; this.row?.classList.toggle('on', open); }
  deal(seed, has) { this.list = pick(seed, has); this.said = ''; }
  note(type, key, n = 1) {
    for (const d of this.list) if (d.type === type && d.key === key && d.got < d.n) { d.got = Math.min(d.n, d.got + n); if (d.got < d.n) continue; const all = this.list.every((q) => q.got >= q.n); this.H.earn(all ? DARE.each + DARE.all : DARE.each); this.H.tell(all ? `All three done. $${DARE.each + DARE.all}` : `Done: ${d.name}. $${DARE.each}`, 2.6); this.H.sound('done', this.H.play.player.x, this.H.play.player.z); }
  }
  /** Once a frame; the page is only touched when something on it has changed. */
  draw(on) {
    const box = this.box; if (this.shown !== on) { this.shown = on; box.classList.toggle('on', on); this.pad.classList.toggle('on', on); if (!on) this.fold(false); } if (!on) return;
    const S = this.H.by.stars?.list || [], stars = S.length ? `Stars ${S.filter((o) => o.taken).length} of ${S.length}` : '', lines = this.list.map((d) => [d.got >= d.n, d.n > 1 && d.got < d.n ? `${d.name} (${d.got}/${d.n})` : d.name]), said = stars + JSON.stringify(lines);
    if (said === this.said) return; this.said = said; box.textContent = ''; for (const [done, text] of [...lines, ...(stars ? [[false, stars]] : [])]) { const p = make('p', '', box); p.textContent = text; if (done) p.className = 'done'; }
  }
}
