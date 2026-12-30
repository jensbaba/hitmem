// THE LIGHT OF THE DAY. The sun stands where it stands, for the shadows of the city are drawn only once; what changes is its colour, the sky, the air and how far the signs carry.
// Everything in the street reads these few numbers (style.js), so another light costs nothing and is there from one picture to the next.
// In a party the light belongs to the round: whoever plays the same round sees the same evening. Alone you may choose.
import { U } from './style.js';
import { rng } from './kit.js';

// sun, low, high: sunlight, and what comes from below and from above. sky: colour, and how much of its own colour it keeps. rim: what lies along the horizon. air: the distance.
// glare: the disc and the shafts between the houses. signs: how far they light the street. paper: how bright a sign may be itself. day: 1 = nobody has switched the lamps on. cover: more cloud.
export const LIGHTS = [
  { name: 'Midday', sun: [1.0716, .8742, .6392], low: [.175, .150, .142], high: [.250, .318, .420], sky: [1, 1, 1, 1], rim: [0, 0, 0], air: [1, 1, 1], glare: 1, signs: 1, paper: 1, day: 1, cover: 0 },
  { name: 'Morning', sun: [1.02, .98, .86], low: [.165, .175, .185], high: [.290, .350, .430], sky: [1.12, 1.16, 1.14, .82], rim: [.09, .07, .04], air: [1.10, 1.14, 1.12], glare: .75, signs: .8, paper: .95, day: 1, cover: -.06 },
  { name: 'Overcast', sun: [.20, .21, .22], low: [.215, .220, .230], high: [.400, .425, .460], sky: [.92, .95, 1.0, .30], rim: [.03, .035, .04], air: [.98, 1.0, 1.02], glare: .10, signs: 1.25, paper: 1.05, day: .7, cover: .30 },
  { name: 'Evening', sun: [.95, .44, .20], low: [.145, .105, .105], high: [.160, .165, .255], sky: [.56, .50, .66, 1.05], rim: [.50, .20, .05], air: [.96, .66, .62], glare: 1.25, signs: 2.0, paper: 1.35, day: .35, cover: .02 },
  { name: 'Night', sun: [.050, .066, .105], low: [.050, .046, .062], high: [.052, .066, .112], sky: [.085, .095, .15, .9], rim: [.030, .018, .034], air: [.14, .13, .20], glare: .02, signs: 3.0, paper: 1.7, day: 0, cover: .05 },
];
const ODDS = [.34, .52, .68, .86, 1];
/** The light of a round. */
export const lightOf = (seed) => { const k = rng((seed ^ 0x51ed) >>> 0)(); return ODDS.findIndex((p) => k < p); };
export function shine(i) {
  const L = LIGHTS[i] || LIGHTS[0]; for (const [u, k] of [['uSun', 'sun'], ['uLow', 'low'], ['uHigh', 'high'], ['uSky', 'sky'], ['uRim', 'rim'], ['uAir', 'air']]) U[u].value.fromArray(L[k]);
  U.uGlare.value = L.glare; U.uSigns.value = L.signs; U.uPaper.value = L.paper; U.uDay.value = L.day; U.uCover.value = L.cover;
}
