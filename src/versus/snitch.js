// WHO TELLS ON YOU. Somebody has to see you do it. People notice whoever runs, pushes or steals, and it is only noticed by eyes that are there: an empty
// street sees nothing. When it has been enough, one of them takes out a phone. That one is marked, stands still, and needs a few seconds: get out of sight, or go up
// and pay, and nothing is said. If the call goes through the hitmen hear roughly where you were last seen. After that the street leaves you alone for
// a while, a longer while every time, and whoever has called once does not do it again this round.
import { SNITCH as N } from './rules.js';

const clamp = (x) => Math.min(1, Math.max(0, x));

export class Snitch {
  /** eyes(p, r) -> passers-by within r who can see p, nearest first; sees(w, p, r) -> whether w still can; free(w) -> whether w is still on the phone. */
  constructor(eyes, sees, free) { this.eyes = eyes; this.sees = sees; this.free = free; this.reset(); }
  reset() { this.heat = 0; this.full = false; this.runs = 0; this.quiet = 0; this.calls = 0; this.call = null; this.told = new Set(); this.last = null; this.mute = true; this.seen = []; this.lookAt = -9; }
  /** Something done at once: a push, a stolen wallet. Nobody there, nothing noticed. */
  set(v) { if (v <= this.heat || this.seen.length) this.heat = clamp(v); }
  /**
   * One frame. o = { p, run, fast (in a car), inside, hidden, calm (how quickly it goes away inside), away (nobody can see them now), mute (nobody calls), crowd (how many right next to them) }.
   * Returns null, 'call' (somebody takes out a phone), 'told', 'lost' or 'broken'.
   */
  step(t, dt, o) {
    const p = o.p; this.mute = o.mute; if (this.heat >= 1) this.full = true; if (t - this.lookAt > .25 || t < this.lookAt) { this.lookAt = t; this.seen = o.away || o.hidden ? [] : this.eyes(p, N.see); }
    const n = this.seen.length, loud = o.run || o.fast; this.runs = o.run ? this.runs + dt : 0; let h = this.heat;
    if (loud && n && (o.fast || this.runs > .7)) h += dt * (N.one + N.each * Math.min(n - 1, 3));
    else if (o.inside) h += dt * o.calm; else if (!loud || !n) h -= dt * (!n ? N.alone : o.crowd > 1 ? N.among : N.walk);
    this.heat = o.mute ? Math.min(clamp(h), N.lid) : clamp(h); if (this.quiet > 0) { this.quiet -= dt; this.heat = Math.min(this.heat, N.lid); }
    const C = this.call; if (C) {
      if (!this.free(C.w)) return this.end(N.again, 'broken');
      if (!o.away && !o.hidden && this.sees(C.w, p, N.lose)) { C.x = p.x; C.z = p.z; C.gone = 0; } else if ((C.gone += dt) > N.blink) { this.heat = Math.min(this.heat, .5); return this.end(N.again, 'lost'); }
      C.at ??= t; C.k = clamp((t - C.at) / N.call); if (C.k < 1) return null; this.heat = N.after; this.calls++; return this.end(Math.min(N.most, N.rest + N.more * (this.calls - 1)), 'told');
    }
    // Enough is enough: that is not over the moment you stop.
    if (this.heat >= 1) this.full = true; else if (this.heat < N.lid + .05) this.full = false;
    if (!this.full || this.quiet > 0 || o.hidden || o.away || o.mute) return null; const w = this.seen.find((w) => !this.told.has(w) && this.sees(w, p, N.see)); if (!w) return null;
    return this.start(w, p);
  }
  /** This one takes out a phone. */
  start(w, p) { this.full = false; this.told.add(w); this.call = { w, x: p.x, z: p.z, k: 0, gone: 0 }; return 'call'; }
  /** Somebody who knows your picture from the wall does not wait until you run. The same few seconds, the same peace afterwards. */
  knows(p) { if (this.call || this.quiet > 0 || this.mute) return false; const w = this.seen.find((w) => !this.told.has(w)); if (!w) return false; this.start(w, p); return true; }
  end(quiet, what) { this.last = this.call; this.call = null; this.quiet = quiet; return what; }
  /** Paid: nothing is said, and the street has seen nothing. */
  hush() { if (!this.call) return; this.heat = N.after; this.end(N.rest, 'paid'); }
}
