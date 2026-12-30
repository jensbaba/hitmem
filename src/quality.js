// HOW MUCH THIS DEVICE CAN CARRY. Decided once, before anything is built; everybody else reads Q and never asks again.
//   2 a real computer: everything    1 a good tablet or a small laptop    0 a phone or a modest tablet    -1 the same, without the guests in the street
// A page that died while it was loading or playing leaves a note behind, and the next try goes one step down. ?quality=-1..2 in the address overrules it all.
const KEY = 'ts.quality', BUSY = 'ts.busy', KEEP = 14 * 864e5; // ms a lower step is remembered, after that it may try again

const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* a private window: nothing is remembered */ } };

function guess() {
  const touch = matchMedia('(pointer: coarse)').matches, cores = navigator.hardwareConcurrency || 4, memory = navigator.deviceMemory || 0; // memory: Safari and Firefox do not tell
  if (touch) return Math.min(screen.width, screen.height) >= 700 && cores >= 8 && (!memory || memory >= 8) ? 1 : 0;
  return cores <= 4 || memory && memory <= 4 ? 1 : 2;
}
function choose() {
  const asked = /[?&]quality=(-?[0-2])\b/.exec(location.search); if (asked) return Math.max(-1, +asked[1]);
  const had = read(KEY); let step = guess(); if (had && Number.isFinite(had.step) && Date.now() - had.at < KEEP) step = Math.min(step, had.step);
  const died = read(BUSY); if (died && Number.isFinite(died.step)) { step = Math.max(-1, Math.min(step, died.step - 1)); if (died.step < 2) write(KEY, { step, at: Date.now() }); } // a computer that was switched off gets the full picture back the time after
  return step;
}

const step = choose(), tiny = step < 1;
export const Q = {
  step, tiny, low: step < 2, bare: step < 0,
  dots: [6.5e5, 1.3e6, Infinity][Math.max(0, step)], sharp: [1.5, 1.25, 1.6][Math.max(0, step)], // most dots of a picture, and most dots per point of the screen
  frames: step < 2 ? .5 : 1,     // share of the baked frames of a clip that is kept; the rest is drawn in between
  sheet: step < 2 ? .5 : 1,      // size of the sheets with small print
  signs: [.375, .5, 1][Math.max(0, step)],
  body: [.0014, .001, 0][Math.max(0, step)],  // metres: how far the surface of somebody close by may be off (slim.js); 0 = as it was made
  walkers: [84, 130, 380][Math.max(0, step)],
  city: [1536, 2048, 4096][Math.max(0, step)], near: [512, 1024, 2048][Math.max(0, step)],
};

/** On while the page is in front and at work. Closing it or putting it away is not the same as dying. */
let on = false;
const note = () => write(BUSY, on && !document.hidden ? { step } : null);
export function busy(v) { on = v; note(); }
document.addEventListener('visibilitychange', () => { if (on) note(); }); addEventListener('pagehide', () => write(BUSY, null)); addEventListener('pageshow', () => { if (on) note(); });

/** This was too much: from the next visit on one step lower. False when there is nothing left to leave out. */
export function lower() { if (step < 0) return false; write(KEY, { step: step - 1, at: Date.now() }); return true; }

/** The graphics card has it now: a small device need not keep a second copy. Only for what is never changed or read again. */
export function release(geometry) {
  if (!Q.low) return; if (!geometry.boundingSphere) geometry.computeBoundingSphere(); const drop = function () { this.array = null; };
  for (const a of Object.values(geometry.attributes)) if (!a.isInstancedBufferAttribute && !a.isInterleavedBufferAttribute) a.onUpload(drop); geometry.index?.onUpload(drop);
}
/** The same for a picture that was drawn on a canvas. */
export function releaseCanvas(texture) { if (Q.low) texture.onUpdate = () => { const c = texture.image; texture.onUpdate = null; if (c?.getContext) c.width = c.height = 1; }; }
