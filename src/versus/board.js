// WHAT STANDS ON THE GLASS WHEN YOU PLAY AGAINST EACH OTHER: the clock, what you have, what your hand could do now, the card at the start, the result.
import { lost } from '../game/pause.js';
import { HIT, MODES, RING, RUN, WRONG } from './rules.js';

const $ = (id) => document.getElementById(id), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), clock = () => performance.now() / 1000 - lost.here;
export const see = (el, v) => { const q = Math.round(clamp(v) * 50) / 50; if (el.shown !== q) { el.shown = q; el.style.opacity = String(q); } }, say = (el, s) => { if (el.said !== s) { el.said = s; el.textContent = s; } }, mark = (el, name, on) => { on = !!on; const k = '_' + name; if (el[k] !== on) { el[k] = on; el.classList.toggle(name, on); } }, prop = (el, n, v) => { const k = '$' + n; if (el[k] !== v) { el[k] = v; el.style.setProperty(n, v); } };
export const make = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
export const TINT = { [HIT]: '#ff4d85', [RUN]: '#4debdb', 0: '#ff9e47' };
export const mmss = (s) => { const n = Math.max(0, Math.ceil(s)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };
const touch = matchMedia('(pointer: coarse)').matches;

export class Board {
  constructor(game) {
    this.g = game; this.e = {}; for (const id of ['vs', 'vsClock', 'vsPips', 'vsTeams', 'vsCash', 'vsHeat', 'vsHp', 'vsBag', 'vsDo', 'vsKey', 'vsWhat', 'vsPrice', 'vsCard', 'vsBig', 'vsSmall', 'vsPics', 'vsWait', 'vsEnd', 'vsWin', 'vsWhy', 'vsRows', 'vsNote']) this.e[id] = $(id); this.pics = []; this.note = { s: '', until: 0 }; this.key = '';
    this.photos = Array.from({ length: 3 }, () => { const c = document.createElement('canvas'); c.width = 320; c.height = 400; return { c, key: '', name: '', id: '' }; });
  }
  tell(s, sec = 2.6) { this.note.s = s; this.note.until = clock() + sec; }

  /** The card with which a round opens. */
  card(big, small, tint, pics, wait) {
    const E = this.e; say(E.vsBig, big); say(E.vsSmall, small); prop(E.vs, '--c', tint); E.vsPics.replaceChildren(...pics.map((p, i) => { const f = make('figure'), c = document.createElement('canvas'); c.width = 320; c.height = 400; c.getContext('2d').drawImage(p.c, 0, 0); f.append(c, make('figcaption', '', p.name)); f.style.setProperty('--r', `${[2.2, -2.6, 1.4][i % 3]}deg`); return f; })); this.wait = wait; mark(E.vsCard, 'on', true);
  }
  uncard() { mark(this.e.vsCard, 'on', false); }
  /** The end: { big, small, tint, rows: [{ name, side, what, points, total, me }] }. */
  end(o) {
    const E = this.e; if (!o) { mark(E.vsEnd, 'on', false); return; } say(E.vsWin, o.big); say(E.vsWhy, o.small); prop(E.vs, '--c', o.tint);
    E.vsRows.replaceChildren(...o.rows.map((r, i) => { const l = make('li', r.me ? 'me' : ''); l.style.setProperty('--t', TINT[r.side] || TINT[0]); l.style.setProperty('--d', `${.25 + i * .12}s`); l.append(make('b', '', r.name), make('span', '', r.what), make('i', '', r.points ? '+' + r.points : '0'), make('em', '', String(r.total))); return l; })); mark(E.vsEnd, 'on', true);
  }

  step() {
    const g = this.g, E = this.e, now = clock(), on = g.phase === 'play', hud = on && !g.card && !g.over, S = g.side, T = g.T;
    see(E.vsClock, on && !g.card ? 1 : 0); if (on) { const left = T.time + T.head - g.u; say(E.vsClock, mmss(left)); mark(E.vsClock, 'late', left < 30); }
    see(E.vsTeams, on && !g.card ? 1 : 0); see(E.vsPips, on && !g.card && (T.jobs || g.outside) ? 1 : 0); if (on) { this.teams(g); this.pips(g, T); }
    see(E.vsCash, hud ? .95 : 0); say(E.vsCash, '$' + g.cash); const up = hud && g.s !== 'o' && g.s !== 'e';
    see(E.vsHeat, up && S === RUN ? .95 : 0); { const h = Math.round(clamp(g.heat) * 50) / 50; prop(E.vsHeat, '--h', String(h)); mark(E.vsHeat, 'hot', g.heat > .55); }
    see(E.vsHp, up && T.hp > 1 && S === RUN ? .95 : 0); { const k = `${g.hp}/${T.hp}/${g.bag.vest ? 1 : 0}`; if (E.vsHp.key !== k) { E.vsHp.key = k; E.vsHp.replaceChildren(...Array.from({ length: T.hp + (g.bag.vest ? 1 : 0) }, (_, i) => make('i', i < g.hp ? 'on' : i >= T.hp ? 'vest' : ''))); } }
    { const b = [], B = g.bag, key = touch ? '' : 'G  '; if (S === HIT) b.push(`${g.play.mag} / ${B.mags}`); if (B.crack) b.push(`${key}Firecrackers ${B.crack}`); if (g.fast > 0) b.push(`Coffee ${Math.ceil(g.fast)}`); if (g.wrongs && S === HIT) b.push(`${g.wrongs} of ${WRONG} wrong`); say(E.vsBag, b.join('     ')); see(E.vsBag, up && b.length ? .9 : 0); }
    // What the hand could do.
    const o = hud && !g.shop.open ? g.can : null; see(E.vsDo, o ? 1 : 0); if (o) { say(E.vsKey, touch ? '' : 'E'); say(E.vsWhat, o.label); say(E.vsPrice, o.price ? '$' + o.price : ''); mark(E.vsDo, 'poor', o.price > g.cash); mark(E.vsDo, 'quick', !!o.left); prop(E.vsDo, '--k', (o.left ? clamp(o.left()) : g.busy ? clamp(g.busy.k) : 0).toFixed(3)); }
    const n = on && now < this.note.until && !g.card ? this.note.s : ''; if (n) say(E.vsNote, n); see(E.vsNote, n ? 1 : 0);
    if (g.card) { const w = Math.ceil(T.head - g.u); say(E.vsWait, S === HIT && T.mode !== RING && w > 0 ? `They hide for ${w}` : ''); }
  }
  /** One little figure for everybody: hitmen on the left, runners on the right. */
  teams(g) {
    const L = g.seats || [], k = L.map((s) => `${s.side}${g.stateOf(s)}${s.id === g.play.id ? 1 : 0}`).join(); if (k === this.key) return; this.key = k; const E = this.e.vsTeams, ring = g.T.mode === RING; E.replaceChildren(...L.slice().sort((a, b) => a.side - b.side).map((s) => { const i = make('i', (s.id === g.play.id ? 'me ' : '') + { d: 'down', o: 'out', e: 'away' }[g.stateOf(s)] || ''); i.style.setProperty('--t', ring ? TINT[0] : TINT[s.side]); return i; }));
  }
  pips(g, T) {
    const n = T.mode === RING ? T.goal : g.outside ? 0 : T.jobs, d = T.mode === RING ? g.got : g.done.size, word = T.mode === RING ? '' : g.outside ? 'Way out open' : '', k = `${n}/${d}/${word}`; const E = this.e.vsPips; if (E.key === k) return; E.key = k; E.replaceChildren(...Array.from({ length: n || 0 }, (_, i) => make('i', i < d ? 'on' : '')), ...(word ? [make('span', '', word)] : []));
  }
  hide() { const E = this.e; for (const k of ['vsClock', 'vsTeams', 'vsPips', 'vsCash', 'vsHeat', 'vsHp', 'vsBag', 'vsDo', 'vsNote']) see(E[k], 0); this.uncard(); this.end(null); this.key = ''; }
}
export const modeWord = (m) => MODES[m];
