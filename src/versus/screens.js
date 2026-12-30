// THE BIG SCREENS CAN SHOW THE STREET ITSELF. A second, small camera looks down on somebody or on everybody, and its picture lies over the signs for a while.
import * as THREE from 'three';
import { BUILDINGS, groundY } from '../layout.js';
import { PAL, lean } from '../style.js';
import { renderInto } from '../game/room.js';

const W = 448, H = 252, EVERY = .11; // dots, and seconds between two pictures
export class Screens {
  constructor(play) {
    this.play = play; this.until = 0; this.dark = 0; this.last = 0; this.k = 0; this.n = 0; this.cam = new THREE.PerspectiveCamera(46, W / H, .3, 220); this.at = new THREE.Vector3(); this.eye = new THREE.Vector3(); this.kind = ''; this.who = null;
    this.rt = new THREE.WebGLRenderTarget(play.ctx.low ? W / 2 : W, play.ctx.low ? H / 2 : H, { type: THREE.HalfFloatType }); const P = [], uv = [], ix = [];
    for (const B of Object.values(BUILDINGS)) for (const [w, u0, u1, y0, y1, kind] of B.signs) {
      if (kind !== 'screen') continue; const p = B.poly[w], q = B.poly[(w + 1) % B.poly.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l, nx = -uz, nz = ux, out = .95, a = Math.min(u0, u1) + .5, c = Math.max(u0, u1) - .5; let lo = y0 + .5, hi = y1 - .5, L = a, R = c;
      const wide = (c - a) / (hi - lo), want = W / H; if (wide > want * 1.5) { const m = (a + c) / 2, h = (hi - lo) * want * .75; L = m - h; R = m + h; } else if (wide < want * .62) { const m = (lo + hi) / 2, h = (c - a) / want * .8; lo = m - h; hi = m + h; } // a picture nobody has to squint at: cut, never stretched far
      const at = (u, y) => [p[0] + ux * u + nx * out, y, p[1] + uz * u + nz * out]; const i = P.length / 3; P.push(...at(L, lo), ...at(R, lo), ...at(R, hi), ...at(L, hi)); uv.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); lean(g);
    this.mat = new THREE.ShaderMaterial({ uniforms: { map: { value: this.rt.texture }, k: { value: 0 }, dark: { value: 0 }, frame: { value: new THREE.Color(PAL.red) } }, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vQ; void main(){ vQ=uv; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }',
      fragmentShader: `uniform sampler2D map; uniform float k, dark; uniform vec3 frame; varying vec2 vQ; void main(){ vec2 e=abs(vQ-.5)*2.; if(max(e.x,e.y)>k) discard; vec3 c=texture2D(map,vQ).rgb*1.35+.02; vec2 g=fract(vQ*vec2(150.,84.))-.5; float px=length(fwidth(vQ*vec2(150.,84.))); c*=1.-.35*smoothstep(.22,.5,max(abs(g.x),abs(g.y)))*(1.-smoothstep(.3,.9,px));
  float b=max(step(.955,e.x),step(.93,e.y)); c=mix(c,frame*.9,b*(1.-dark)); gl_FragColor=vec4(mix(c,vec3(.012,.013,.018),dark),1.); }` });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.matrixAutoUpdate = false; play.world.add(this.mesh);
  }
  /** who: a body to follow, or null for the crowd as a whole. */
  show(t, sec, who = null, x = 0, z = 0) { if (t < this.dark) return false; this.until = t + sec; this.who = who; this.last = 0; this.at.set(x, 1, z); this.eye.set(0, 0, 0); return true; }
  black(t, sec) { this.dark = t + sec; this.until = 0; }
  off() { this.until = this.dark = 0; this.k = 0; this.mesh.visible = false; this.who = null; }
  /** list: whom the crowd has just drawn. */
  step(t, dt, list, camera) {
    const on = t < this.until, black = t < this.dark; this.k = Math.min(1, Math.max(0, this.k + (on || black ? dt * 3 : -dt * 3))); const m = this.mesh; m.visible = this.k > .01; if (!m.visible) return; const u = this.mat.uniforms; u.k.value = this.k; u.dark.value = black ? 1 : 0; if (!on || t - this.last < EVERY && t >= this.last) return; this.last = t;
    const w = this.who, A = this.at, E = this.eye, C = this.cam; if (w) { A.x += (w.px - A.x) * (E.y ? .5 : 1); A.z += (w.pz - A.z) * (E.y ? .5 : 1); } const y = groundY(A.x, A.z), side = A.x < 0 ? 1 : -1, d = w ? 5.2 : 11, up = w ? 5.4 : 8.5; // from a lamp post on the side of the roadway
    if (!E.y) E.set(A.x + side * d, y + up, A.z + d * 1.1); else if (w) { E.x += (A.x + side * d - E.x) * .2; E.z += (A.z + d * 1.1 - E.z) * .2; } C.position.copy(E); C.lookAt(A.x, y + 1.1, A.z); C.updateMatrixWorld(); const P = this.play; m.visible = false;
    try { P.crowd.draw(list, t, C); P.wear(list, t); renderInto(P.renderer, this.rt, P.scene, C); P.crowd.draw(list, t, camera); } catch (e) { console.error('Switched off: the street on the screens.', e); this.until = 0; } m.visible = true;
  }
}
