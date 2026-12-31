// Builds the city behind the loading bar, then hands every frame to game/play.js.
import * as THREE from 'three';
import { lean, paint, makeSky, makeSun, makePost } from './style.js';
import { Builder, Decals } from './kit.js';
import { BUILDINGS, Collide } from './layout.js';
import { Crowd } from './crowd.js';
import { Player } from './player.js';
import { join } from './net.js';
import { Menu } from './menu.js';
import { PEOPLE } from './people.js';
import { slimmer } from './slim.js';
import { buildWalkers } from './paths.js';
import { Pause, lost } from './game/pause.js';
import { Pace } from './pace.js';
import { Q, busy, lower, release } from './quality.js';
import { shared } from './together.js';
import { Play } from './game/play.js'; // brings the wardrobe and the clips of the happenings with it, before anybody is baked

const $ = (id) => document.getElementById(id), bar = $('bar'), note = $('boot');
const low = Q.low;
// Everything fixed to a building leans with the city; loose things in the street stay upright.
const LOOSE = new Set(['props', 'traffic', 'streetlife', 'trash', 'deliveries', 'stalls']);
const idle = () => new Promise((r) => setTimeout(r, 0)), progress = (k) => { bar.style.transform = `scaleX(${k})`; };

/** Characters that may be left out: when their file is missing or broken, the rest of the game goes on without them. */
async function guests(path, register) {
  const had = new Set(Object.keys(PEOPLE));
  try { const m = await import(path); m[register](PEOPLE); return m; }
  catch (e) { console.error(`Left out: ${path}.`, e); for (const k of Object.keys(PEOPLE)) if (!had.has(k)) delete PEOPLE[k]; return null; }
}

async function boot() {
  busy(true); // if the page dies from here on, the next try is a lighter one
  await Promise.race([Promise.all([document.fonts.load('800 40px Overpass'), document.fonts.load('600 40px Overpass')]), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
  const canvas = $('view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (document.hidden) { document.addEventListener('visibilitychange', () => location.reload(), { once: true }); return; } if (lower()) { busy(false); location.reload(); } else { note.textContent = 'This device ran out of graphics memory. Close other tabs and try again'; document.body.classList.add('failed'); document.body.classList.remove('in', 'ready'); } });
  // The whole street hangs in one group, so it can be hidden at once while you are in a room below it. Lights stay outside.
  const scene = new THREE.Scene(), world = new THREE.Group(), camera = new THREE.PerspectiveCamera(62, 1, 0.17, 1600); world.name = 'street'; scene.add(world);
  world.add(makeSky()); const sun = makeSun(scene, low), post = makePost(renderer, scene, camera, low);

  const mat = paint(), collide = new Collide(), decals = new Decals(4096), wallDecals = new Decals(4096), leaning = [], casters = new Builder(), ticks = [], movers = [];
  const ctx = {
    scene: world, canvas, low, collide, decals, wallDecals, casters, movers, paintMat: mat, hazards: [], traffic: null, player: null,
    /** Add finished static geometry. cast: true for street-level things whose own shape should throw the shadow. */
    add(name, builder, { cast = false } = {}) { if (!builder.count) return null; const m = new THREE.Mesh(builder.geometry(), mat); m.name = name; m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; world.add(m); return m; },
    tick(fn) { ticks.push(fn); },
  };
  for (const b of Object.values(BUILDINGS)) collide.poly(b.poly);

  const parts = ['ground', 'landmarks', 'west', 'east', 'backdrop', 'signs', 'storefronts', 'props', 'hideout', 'traffic', 'streetlife', 'trash', 'deliveries', 'stalls', 'fame'];
  let solids = [];
  for (let i = 0; i < parts.length; i++) {
    progress((i + .5) / parts.length * .6); await idle();
    if (parts[i] === 'fame') solids = world.children.filter((m) => m.isMesh && !m.isInstancedMesh && m.geometry.attributes.position && m.material.depthWrite && !m.material.transparent); // the last part moves every round
    const had = new Set(world.children); (await import(`./city/${parts[i]}.js`)).build(ctx);
    if (!LOOSE.has(parts[i])) for (const m of world.children) if (!had.has(m) && m.isMesh && !m.isInstancedMesh && m.geometry.attributes.position) leaning.push(m.geometry);
  }
  ctx.fame.place(1 + Math.floor(Math.random() * 1e9)); // every round deals them again
  // Buildings throw shadows from simple hidden volumes, not from their thousands of windows.
  const hidden = paint(); hidden.colorWrite = false; hidden.depthWrite = false;
  const cast = new THREE.Mesh(casters.geometry(), hidden); leaning.push(cast.geometry); cast.castShadow = true; cast.frustumCulled = false; world.add(cast);
  const plates = new THREE.Mesh(decals.b.geometry(), paint({ map: decals.texture(), alphaTest: .5 })); plates.receiveShadow = true; world.add(plates);
  if (wallDecals.b.count) { const w = new THREE.Mesh(wallDecals.b.geometry(), paint({ map: wallDecals.texture(), alphaTest: .5 })); w.receiveShadow = true; leaning.push(w.geometry); world.add(w); }
  for (const g of new Set(leaning)) lean(g);

  progress(.62); await idle(); try { (await import('./city/edges.js')).edges(solids, collide); } catch (e) { console.error('Edges:', e); }
  if (low) for (const m of solids) release(m.geometry); solids = null; if (low) { release(cast.geometry); release(plates.geometry); }
  const walkers = ctx.walkers = buildWalkers({ low }); if (!Q.bare) await guests('./game/artists.js', 'registerArtists'); let strays = Q.bare ? null : await guests('./game/strays.js', 'registerStrays'), visitors = Q.bare ? null : await guests('./game/visitors.js', 'registerVisitors'), crowd;
  progress(.66); await idle();
  { const before = new Set(world.children), cap = walkers.length + 150;
    const gather = async () => { const c = new Crowd(world, {}, cap, ctx), here = new Set(walkers.map((w) => w.person)), all = Object.entries(PEOPLE).filter(([k, p]) => (Q.tiny ? here.has(k) : !p.few && !p.own)); c.people = PEOPLE; let from = performance.now(); for (let i = 0; i < all.length; i++) { c.add(...all[i]); if (performance.now() - from > 40) { progress(.66 + .2 * i / all.length); await idle(); from = performance.now(); } } c.later.unshift(...Object.keys(PEOPLE).filter((k) => !c.kinds[k] && !PEOPLE[k].own && (!PEOPLE[k].few || here.has(k))).map((k) => () => { if (!c.kinds[k]) c.add(k, PEOPLE[k]); })); return c; }; // a phone starts with who is in the street; the rest, and whoever in costume walks about, is made on the start screen; anybody else in costume when first seen
    await slimmer;
    try { crowd = await gather(); }
    catch (e) { // one of the guests cannot be built: the street without them
      if (!Object.keys(PEOPLE).some((k) => k.includes(':'))) throw e; console.error('Left out: artists, strays and visitors.', e); strays = visitors = null; for (const k of Object.keys(PEOPLE)) if (k.includes(':')) delete PEOPLE[k];
      for (const m of [...world.children]) if (!before.has(m)) world.remove(m); crowd = await gather();
    } }
  ctx.crowd = crowd; const player = ctx.player = new Player(camera, canvas, collide, movers); player.fend = (p, y) => crowd.fend(p, y);

  const lens = () => { const w = innerWidth, h = innerHeight; camera.aspect = w / h; camera.fov = w > h ? 62 : 74; camera.updateProjectionMatrix(); };
  const fit = () => { const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, Q.sharp, Math.sqrt(Q.dots / (w * h))); renderer.setPixelRatio(pr); renderer.setSize(w, h, false); post.size(w, h, pr); lens(); };
  addEventListener('resize', fit); fit();

  const play = new Play({ renderer, scene, world, camera, sun, post, ctx, ticks, walkers, crowd, player, strays, visitors, fit: lens });
  await play.load((k) => progress(.86 + k * .14));

  // Shared world clock: everyone in a party sees the same cars and the same crowd.
  const clock = () => (shared.now() - lost.world) % 172800, pause = new Pause(play, player), pace = new Pace(post);
  let last = performance.now(), seen = 0, broken = false;
  function frame(now) {
    requestAnimationFrame(frame);
    const real = Math.max(0, (now - last) / 1000), rate = pause.step(real), dt = Math.max(1e-4, Math.min(.05, real) * rate); last = now;
    if (seen >= 5 && play.mode === 'menu') { play.sound.hush(true); crowd.catchUp(); return; } // the start screen has pictures of its own: the street rests until somebody plays
    play.sound.hush(rate === 0 || document.hidden && !play.party);
    if (rate === 0) { if (pause.redraw) { pause.redraw = false; renderer.info.reset(); post.render(clock(), dt); } return; } // time stands still: the last picture stays
    pause.redraw = false;
    shared.step(dt, !player.on || play.mode === 'wait');
    try { play.frame(clock(), dt); } catch (e) { if (!broken) { broken = true; console.error(e); } }
    if (player.on) pace.step(real);
    if (seen < 5 && ++seen === 5) {
      if (low) { cast.visible = false; if (Q.tiny) for (const m of world.children) if (!m.isInstancedMesh) m.castShadow = false; } // their shadows are on the city's map, which is drawn only once
      document.body.classList.add('ready'); menu.ready(); // the street has thrown its shadows; now it may be hidden
    }
  }

  const menu = new Menu(async (kind, code) => {
    if (player.on) return; if (kind === 'alone') { play.begin(); return; } const against = kind === 'against'; if (against && !play.versus) throw new Error('This part of the game could not be loaded');
    // Whoever hunts together and whoever plays against each other never meet, even with the same code.
    let gone = false, left = false; const party = await join(against ? 'vs' + code : code, (m, ids) => { if (!left) play.onPlayers(m, ids); }, () => { if (left) return; gone = true; play.onLost(); }, (on) => { if (!left) play.onGap(on); }); play.left = () => { left = true; play.left = null; };
    if (gone && against) throw new Error('The connection was lost'); play.begin(gone ? null : party, code, against);
  });
  $('closet').addEventListener('click', () => { if (!player.on && document.body.classList.contains('ready')) play.wardrobe(); });
  play.onMenu = (word) => { menu.back(); if (word) { menu.ask('against', play.code.toUpperCase()); $('note').textContent = word; } };
  requestAnimationFrame(frame);
}
boot().catch((e) => { console.error(e); note.textContent = 'The game could not start: ' + e.message; document.body.classList.add('failed'); });
