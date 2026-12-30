// THE START SCREEN. Three words over a few pictures from the street, and a party code for whoever does not play alone.
import { cleanCode } from './net.js';
import { icon } from './icons.js';

const $ = (id) => document.getElementById(id), touch = matchMedia('(pointer: coarse)').matches, SIGNS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no signs that look like others
export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => SIGNS[b % SIGNS.length]).join('');

/** The pictures behind the words, two for every way to play. One fades into the next; each comes a little closer while you look. */
class Shots {
  constructor() {
    this.box = $('shots'); this.up = matchMedia('(max-aspect-ratio:1/1)'); this.kind = 'alone'; this.n = 1; this.layers = new Map([['alone1', this.box.querySelector('img')]]); this.on = 'alone1'; this.up.addEventListener('change', () => { for (const [k, e] of this.layers) e.src = this.file(k); });
    addEventListener('load', () => setTimeout(() => { for (const k of ['alone', 'together', 'against']) this.layer(k + 1); }, 400)); this.timer = 0; this.wait();
  }
  file(k) { return `shots/${k}${this.up.matches ? '-up' : ''}.webp`; }
  layer(k) { let e = this.layers.get(k); if (!e) { e = new Image(); e.alt = ''; e.src = this.file(k); this.layers.set(k, e); this.box.append(e); } return e; }
  wait() { clearTimeout(this.timer); this.timer = setTimeout(() => this.next(), 7000); }
  /** With a mouse the pictures stay with the word it is on. A thumb points at nothing until it chooses, so there they all come by. */
  next() { if (!document.hidden && !document.body.classList.contains('in')) { const K = ['alone', 'together', 'against']; if (this.n === 2 && touch && !this.held) this.kind = K[(K.indexOf(this.kind) + 1) % 3]; this.n = 3 - this.n; this.show(); } else this.wait(); }
  of(kind, held) { this.held = held; if (kind === this.kind) return; this.kind = kind; this.n = 1; this.show(); }
  show() { const k = this.kind + this.n, e = this.layer(k); this.wait(); if (k === this.on) return; this.on = k; const go = () => { if (this.on !== k) return; for (const o of this.layers.values()) o.classList.toggle('on', o === e); }; e.decode().then(go, () => {}); /* a picture that cannot be had leaves the one before it */ }
}

export class Menu {
  /** go(kind, code): 'alone', 'together' or 'against'. Resolves when the street is yours, or throws an Error to be read. */
  constructor(go) {
    this.go = go; this.box = $('start'); this.form = $('coop'); this.items = [$('solo'), $('friends4'), $('rivals')]; this.kinds = ['alone', 'together', 'against']; this.i = -1; this.busy = false; this.kind = ''; this.shots = new Shots();
    this.items.forEach((b, i) => { b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !this.kind) this.pick(i); }); b.addEventListener('focus', () => { if (!this.kind) this.pick(i); }); b.addEventListener('click', () => { this.pick(i); if (i) this.ask(this.kinds[i]); else { this.shut(); this.start('alone', ''); } }); });
    this.form.addEventListener('submit', (e) => { e.preventDefault(); const c = cleanCode($('code').value).slice(0, 10); if (!c) { $('note').textContent = 'Type a code'; $('code').focus(); return; } this.start(this.kind, c); });
    $('fresh').addEventListener('click', () => { $('code').value = newCode(); $('note').textContent = ''; }); $('undo').addEventListener('click', () => { this.shut(); this.items[this.i]?.focus({ preventScroll: true }); });
    $('help').addEventListener('click', () => { const on = $('keys').classList.toggle('on'); $('help').setAttribute('aria-expanded', String(on)); });
    addEventListener('keydown', (e) => {
      if (document.body.classList.contains('in') || !document.body.classList.contains('ready') || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Escape') { $('keys').classList.remove('on'); $('help').setAttribute('aria-expanded', 'false'); if (this.kind) $('undo').click(); return; }
      if (this.kind) return; const d = /^(ArrowDown|KeyS)$/.test(e.code) ? 1 : /^(ArrowUp|KeyW)$/.test(e.code) ? -1 : 0; if (d) { e.preventDefault(); this.items[(this.i + d + 3) % 3].focus({ preventScroll: true }); }
    });
    for (const b of document.querySelectorAll('[data-i]')) b.replaceChildren(icon(b.dataset.i)); addEventListener('resize', () => this.pick(this.i, true)); this.pick(0);
  }
  /** The street is there. A link from a friend goes straight to the code. */
  ready() {
    this.pick(Math.max(0, this.i), true); const q = new URLSearchParams(location.search); for (const k of ['together', 'against']) { const c = cleanCode(q.get(k) || '').slice(0, 10); if (c) { this.pick(this.kinds.indexOf(k)); this.ask(k, c.toUpperCase()); return; } } if (!touch) this.items[0].focus({ preventScroll: true });
  }
  back() { this.busy = false; this.lock(false); this.shut(); this.pick(Math.max(0, this.i), true); this.items[this.i].focus({ preventScroll: true }); }
  pick(i, force = false) { if (i === this.i && !force || i < 0) return; this.i = i; const b = this.items[i], s = this.box.style; this.items.forEach((q, k) => q.classList.toggle('lit', k === i)); s.setProperty('--c', b.dataset.c); s.setProperty('--y', b.offsetTop + 'px'); s.setProperty('--h', b.offsetHeight + 'px'); $('about').textContent = b.dataset.about; this.shots.of(this.kinds[i], !!this.kind); }
  ask(kind, code = '') { const f = $('code'); this.kind = kind; this.shots.of(kind, true); if (code) f.value = code; else if (!f.value) f.value = newCode(); $('note').textContent = ''; this.form.classList.add('on'); if (!touch) { f.focus({ preventScroll: true }); f.select(); } }
  shut() { this.kind = ''; this.shots.held = false; this.form.classList.remove('on'); $('note').textContent = ''; }
  lock(on) { for (const b of [...this.items, $('go'), $('undo'), $('fresh')]) b.disabled = on; }
  async start(kind, code) {
    if (this.busy) return; this.busy = true; this.lock(true); if (touch && !document.fullscreenElement) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {}); /* a phone has few enough dots without the bars of the browser */ if (kind !== 'alone') $('note').textContent = 'Joining…'; try { await this.go(kind, code); $('note').textContent = ''; document.activeElement?.blur?.(); } catch (e) { $('note').textContent = e.message; } this.busy = false; this.lock(false);
  }
}
