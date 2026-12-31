// LOOKALIKES. Whoever in the crowd dresses like a runner is not a copy: the same person at first sight, with a thing or two of their own — other trousers,
// another bag or none, a shade lighter, glasses. Which things depends only on the runner and the round's seed, so it is the same crowd on every screen without
// a word being sent about it.
import { PAL } from '../style.js';
import { mix } from '../kit.js';
import { PEOPLE } from '../people.js';
import { LOOKS } from '../game/looks.js';
import { register } from './own.js';

export const VARIANTS = 4; // made per runner and seed; the crowd shares them out, and hats and faces vary them further

const jeans = mix(PAL.denim, PAL.navy, .45), moss = mix(PAL.bottle, PAL.ochre, .30);
const LEGS = [jeans, mix(PAL.denim, PAL.steel, .28), PAL.soot, mix(PAL.sand, PAL.cream, .25), mix(PAL.umber, PAL.sand, .30), mix(PAL.slate, PAL.steel, .40), moss];
const SHOES = [PAL.white, PAL.ink, PAL.red, PAL.camel, PAL.umber];
const THINGS = [mix(PAL.rust, PAL.cab, .15), mix(PAL.bottle, PAL.copper, .30), mix(PAL.denim, PAL.glassBlue, .35), PAL.soot, PAL.camel, mix(PAL.red, PAL.oxblood, .25), mix(PAL.cab, PAL.ochre, .35)];
// Hair goes one step along its own row, never from black to blond. Dyed hair is what makes somebody who they are, and stays.
const HAIRS = [[mix(PAL.hairA, PAL.ink, .60), PAL.hairA, mix(PAL.hairB, PAL.umber, .60), mix(PAL.hairB, PAL.umber, .20), mix(PAL.ochre, PAL.umber, .30), mix(PAL.ochre, PAL.cream, .40)], [mix(PAL.steel, PAL.bone, .30), mix(PAL.bone, PAL.white, .6)]];

const rgb = (c) => [c >> 16 & 255, c >> 8 & 255, c & 255], apart = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
/** A shade darker, or lighter where it is dark already. On the screen's own scale: mix() would make navy into grey. */
const shaded = (c) => { const [r, g, b] = rgb(c), dark = r * .3 + g * .6 + b * .1 < 100; return rgb(c).reduce((n, v) => n * 256 + Math.round(dark ? v + (255 - v) * .14 : v * .80), 0); };
/** Numbers 0..1 that come out the same everywhere. */
const dice = (seed) => { let s = seed >>> 0; return () => { s = s + 0x6d2b79f5 >>> 0; let t = Math.imul(s ^ s >>> 15, s | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const one = (R, L) => L[Math.floor(R() * L.length)];
/** One of L that is clearly not cur. */
const other = (R, L, cur) => one(R, L.filter((c) => apart(c, cur) > 45));

// Each changes L in one way and says so, or says that there is nothing of that kind to change.
/** What leaves no room for a bag. */
const LADEN = ['guitar', 'cape', 'drum', 'shield', 'blade', 'quiver', 'tank', 'fin', 'spines', 'tail', 'wings', 'bun', 'peel', 'panel', 'cuirass', 'lames', 'corselet', 'fur', 'sepals', 'leaves', 'tummy', 'wraps'];
/** Seen across the street. */
const BIG = {
  legs(L, her, R) { const key = L.skirt != null ? 'skirt' : 'trousers'; if (L.skirt != null && L.skirt === L.cloth) return false; L[key] = other(R, LEGS, L[key] ?? PAL.soot); return true; },
  bag(L, her, R) {
    const key = ['pack', 'satchel', 'handbag'].find((k) => L[k] != null);
    if (key) { if (R() < .35) { delete L[key]; if (key === 'handbag') delete L.umbrella; } else L[key] = other(R, THINGS, L[key]); return true; }
    if (L.gear) { L.gearCol = other(R, THINGS, L.gearCol ?? PAL.red); return true; } if (LADEN.some((k) => L[k] != null)) return false; L[one(R, ['pack', 'satchel', 'handbag'])] = one(R, THINGS); return true;
  },
  shade(L, her, R) {
    const cloth = L.cloth ?? (her ? PAL.camel : mix(PAL.navy, PAL.slate, .16));
    for (const k of ['sleeves', 'hoodCol', 'hoodUp', 'collarCol', 'skirt']) if (L[k] === cloth) L[k] = shaded(cloth);
    for (const k of ['trim', 'lapel', 'facing']) if (L[k] != null) L[k] = shaded(L[k]);
    if (L.hat && L.hoodUp != null || L.masked || L.tail || L.feet) { for (const k of ['hatCol', 'hatTrim', 'band', 'gloves', 'trousers']) if (L[k] === cloth) L[k] = shaded(cloth); for (const k of ['feet', 'tail']) if (L[k]?.col === cloth) L[k] = { ...L[k], col: shaded(cloth) }; } // a suit is one piece from top to toe
    L.cloth = shaded(cloth); return true;
  },
  hat(L, her, R) { const key = L.headscarf != null ? 'headscarf' : L.hat ? 'hatCol' : null; if (!key || L.masked || L.hat && L.hoodUp != null) return false; L[key] = other(R, THINGS, L[key] ?? PAL.ink); if (L.hat) L.hatTrim = mix(L[key], PAL.ink, .25); return true; },
};
/** Seen by whoever looks twice. */
const SMALL = {
  shoes(L, her, R) { const key = ['trainers', 'boots', 'shoes'].find((k) => L[k] != null) || (her ? 'boots' : 'shoes'); L[key] = other(R, SHOES, L[key] ?? PAL.umber); return true; },
  hair(L, her, R) {
    if (L.headscarf != null || L.hoodUp != null || L.hat === 'turban' || L.hairStyle === 'bald') return false;
    const cur = L.hair ?? (her ? PAL.hairB : PAL.hairA), row = HAIRS.find((r) => r.some((c) => apart(c, cur) < 40)); if (!row) return false;
    const i = row.reduce((best, c, j) => (apart(c, cur) < apart(row[best], cur) ? j : best), 0), next = row[i === 0 ? 1 : i === row.length - 1 || R() < .5 ? i - 1 : i + 1];
    L.hair = next; L.hairAlt = mix(next, PAL.umber, .30); if (L.beardCol != null) L.beardCol = next; if (L.face?.browCol != null) L.face = { ...L.face, browCol: mix(next, PAL.umber, .35) }; return true;
  },
  glasses(L, her, R) { if (L.masked) return false; if (L.glasses) delete L.glasses; else { L.glasses = R() < .35 ? 'dark' : 'clear'; L.frames = one(R, [PAL.ink, PAL.umber, PAL.oxblood]); } return true; },
  neck(L, her, R) { const key = ['scarf', 'phones', 'roll', 'tie'].find((k) => L[k] != null); if (!key) return false; if (key === 'phones' && R() < .5) delete L.phones; else L[key] = other(R, THINGS, L[key]); return true; },
};

const shuffled = (R, L) => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
/** Makes the first change of the list that can be made, from place i on. */
const apply = (from, names, i, L, her, R) => { for (let n = 0; n < names.length; n++) if (from[names[(i + n) % names.length]](L, her, R)) return; };

/** The kinds that pass for this one from a distance. Made once per seed; built by the crowd when somebody first wears one. */
export function lookalikes(kind, seed) {
  const P = PEOPLE[kind], look = LOOKS[kind]?.look || P?.look; if (!look) return [];
  const base = kind.split('#')[0], her = base === 'woman'; let h = seed | 0; for (const c of kind) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  return Array.from({ length: VARIANTS }, (_, k) => {
    const name = `${kind}~${seed}.${k}`; if (PEOPLE[name]) return name;
    const order = dice(h), big = shuffled(order, Object.keys(BIG)), small = shuffled(order, Object.keys(SMALL)), R = dice(h + k + 1), L = { ...look };
    apply(BIG, big, k, L, her, R); apply(SMALL, small, k, L, her, R); // one thing to see from across the street, one up close
    register(name, base, L, P.size, P.jog); return name;
  });
}
