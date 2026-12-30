// THE START SCREEN. Three words over the living street, and a party code for whoever does not play alone.
import { cleanCode } from './net.js';

const $ = (id) => document.getElementById(id), touch = matchMedia('(pointer: coarse)').matches, SIGNS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no signs that look like others
export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => SIGNS[b % SIGNS.length]).join('');

export class Menu {
  /** go(kind, code): 'alone', 'together' or 'against'. Resolves when the street is yours, or throws an Error to be read. */
  constructor(go) {
    this.go = go; this.box = $('start'); this.form = $('coop'); this.items = [$('solo'), $('friends4'), $('rivals')]; this.kinds = ['alone', 'together', 'against']; this.i = -1; this.busy = false; this.kind = '';
    this.items.forEach((b, i) => { b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !this.kind) this.pick(i); }); b.addEventListener('focus', () => { if (!this.kind) this.pick(i); }); b.addEventListener('click', () => { this.pick(i); if (i) this.ask(this.kinds[i]); else { this.shut(); this.start('alone', ''); } }); });
    this.form.addEventListener('submit', (e) => { e.preventDefault(); const c = cleanCode($('code').value).slice(0, 10); if (!c) { $('note').textContent = 'Type a code'; $('code').focus(); return; } this.start(this.kind, c); });
    $('fresh').addEventListener('click', () => { $('code').value = newCode(); $('note').textContent = ''; }); $('undo').addEventListener('click', () => { this.shut(); this.items[this.i]?.focus({ preventScroll: true }); });
    $('help').addEventListener('click', () => { const on = $('keys').classList.toggle('on'); $('help').setAttribute('aria-expanded', String(on)); });
    addEventListener('keydown', (e) => {
      if (document.body.classList.contains('in') || !document.body.classList.contains('ready') || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Escape') { $('keys').classList.remove('on'); $('help').setAttribute('aria-expanded', 'false'); if (this.kind) $('undo').click(); return; }
      if (this.kind) return; const d = /^(ArrowDown|KeyS)$/.test(e.code) ? 1 : /^(ArrowUp|KeyW)$/.test(e.code) ? -1 : 0; if (d) { e.preventDefault(); this.items[(this.i + d + 3) % 3].focus({ preventScroll: true }); }
    });
    addEventListener('resize', () => this.pick(this.i, true)); this.pick(0);
  }
  /** The street is there. A link from a friend goes straight to the code. */
  ready() {
    this.pick(Math.max(0, this.i), true); const q = new URLSearchParams(location.search); for (const k of ['together', 'against']) { const c = cleanCode(q.get(k) || '').slice(0, 10); if (c) { this.pick(this.kinds.indexOf(k)); this.ask(k, c.toUpperCase()); return; } } if (!touch) this.items[0].focus({ preventScroll: true });
  }
  back() { this.busy = false; this.lock(false); this.shut(); this.pick(Math.max(0, this.i), true); this.items[this.i].focus({ preventScroll: true }); }
  pick(i, force = false) { if (i === this.i && !force || i < 0) return; this.i = i; const b = this.items[i], s = this.box.style; this.items.forEach((q, k) => q.classList.toggle('lit', k === i)); s.setProperty('--c', b.dataset.c); s.setProperty('--y', b.offsetTop + 'px'); s.setProperty('--h', b.offsetHeight + 'px'); $('about').textContent = b.dataset.about; }
  ask(kind, code = '') { const f = $('code'); this.kind = kind; if (code) f.value = code; else if (!f.value) f.value = newCode(); $('note').textContent = ''; this.form.classList.add('on'); if (!touch) { f.focus({ preventScroll: true }); f.select(); } }
  shut() { this.kind = ''; this.form.classList.remove('on'); $('note').textContent = ''; }
  lock(on) { for (const b of [...this.items, $('go'), $('undo'), $('fresh')]) b.disabled = on; }
  async start(kind, code) {
    if (this.busy) return; this.busy = true; this.lock(true); if (kind !== 'alone') $('note').textContent = 'Joining…'; try { await this.go(kind, code); $('note').textContent = ''; document.activeElement?.blur?.(); } catch (e) { $('note').textContent = e.message; } this.busy = false; this.lock(false);
  }
}
