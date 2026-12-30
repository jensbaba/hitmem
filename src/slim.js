// FEWER TRIANGLES, THE SAME PERSON. Points are only taken away, never moved, and only while the surface stays within `error` metres of where it was modelled.
// Layers of clothing lie four millimetres apart and more, so as long as the error is smaller than that no shirt comes through its coat, and eyes, brows and lips stay.
import * as THREE from 'three';
import { MeshoptSimplifier as M } from 'three/addons/libs/meshopt_simplifier.module.js';
import { coarse } from './kit.js';

let up = false;
/** Wait for this once, before anybody is built. Where it cannot be had, slim() falls back on the coarser way. */
export const slimmer = M.ready.then(() => { up = true; }, (e) => console.error('Models are made lighter the old way:', e));

const NORMAL = .035, COLOUR = .030, BEND = .060, GLOW = .010; // how much a change of light, colour and movement counts, in metres
/** g: from a Builder. error: metres. bones: so that knees and elbows keep the rows of points they fold along. most: no more triangles than this, whatever it costs. */
export function slim(g, error, bones = null, most = Infinity) {
  if (!up) return coarse(g, error * 6);
  const A = g.attributes, P = A.position.array, n = A.position.count, N = A.normal.array, C = A.color.array, F = A.fx?.array, S = A.aSkin?.array, S2 = A.aSkin2?.array, ns = A.normal.itemSize, cs = A.color.itemSize, W = 10, V = new Float32Array(n * W), at = bones?.map((b) => b.pos);
  for (let i = 0; i < n; i++) {
    const o = i * W; for (let k = 0; k < 3; k++) { V[o + k] = N[i * ns + k] / 127; V[o + 3 + k] = Math.sqrt(C[i * cs + k] / 65535); } if (F) V[o + 6] = F[i * 2] + F[i * 2 + 1];
    if (S && at) for (let k = 0; k < 3; k++) V[o + 7 + k] = at[S[i * 4]][k] * S[i * 4 + 2] + at[S[i * 4 + 1]][k] * S[i * 4 + 3] + (S2 ? at[S2[i * 4 + 2]][k] * S2[i * 4] + at[S2[i * 4 + 3]][k] * S2[i * 4 + 1] : 0);
  }
  const all = g.index.array, weights = [NORMAL, NORMAL, NORMAL, COLOUR, COLOUR, COLOUR, GLOW, BEND, BEND, BEND]; let I = M.simplifyWithAttributes(new Uint32Array(all), P, 3, V, W, weights, null, 0, error, ['ErrorAbsolute', 'Prune'])[0];
  if (I.length > most * 3) I = M.simplifyWithAttributes(I, P, 3, V, W, weights, null, Math.floor(most) * 3, 1, ['ErrorAbsolute', 'Prune'])[0];
  const slot = new Int32Array(n).fill(-1), from = []; for (let k = 0; k < I.length; k++) { const i = I[k]; if (slot[i] < 0) { slot[i] = from.length; from.push(i); } I[k] = slot[i]; }
  const o = new THREE.BufferGeometry(); for (const [name, a] of Object.entries(A)) { if (a.isInstancedBufferAttribute) continue; const w = a.itemSize, X = new a.array.constructor(from.length * w); for (let j = 0; j < from.length; j++) for (let q = 0, i = from[j] * w; q < w; q++) X[j * w + q] = a.array[i + q]; o.setAttribute(name, new THREE.BufferAttribute(X, w, a.normalized)); }
  o.setIndex(new THREE.BufferAttribute(from.length < 65536 ? new Uint16Array(I) : I, 1)); return o;
}
