// AGAINST EACH OTHER: who plays what, and by which rules. Nothing but sums; everybody works out the same from the same numbers.
//
//   find   as many runners as hitmen, or more. The runners have errands to do between the others in the street and then leave; the hitmen look for them.
//   run    more hitmen than runners. Hiding is over before it starts: the place of the runner is shown now and then, and there is a car to be reached.
//   ring   hitmen only. Everybody has the picture of the next one, and is in the picture of the one before.
//
// Everything a player does is his own word: where he is, what he has left. A hit is said by whoever fired and taken by whoever was hit.
import { rng } from '../kit.js';

export const HIT = 1, RUN = 2, MODES = ['find', 'run', 'ring'], FIND = 0, CHASE = 1, RING = 2;
export const WRONG = 3; // innocent people, and the contract is void
export const HELP = 2.4, REACH = 1.7, LIE = 24; // seconds to help somebody up, how near, and how long somebody can lie there
/** Whoever has the gun hunts. A runner takes it from a hitman's hip, from behind; in the hand it is safe. head: seconds the new hitman has to wait, left: seconds there are at least after it, calm: seconds in which nobody can take it back. */
export const GUN = { reach: 1.4, head: 5, left: 60, calm: 12 };
export const CARD = 6.5, SHOW = 9; // seconds for the cards at the start, and for the result

/** Codes in ['vs', code, t, ...]. */
export const E = { shot: 1, wrong: 2, react: 3, thing: 4, lift: 5, swap: 6, crack: 7, tip: 8, feed: 9, job: 10, shove: 11, mag: 12, coin: 13, coined: 14, call: 15, ask: 16, moment: 17, cash: 18, hush: 19, down: 20, slip: 21, hit: 22, end: 23, grab: 24, flip: 25 };
/** What somebody visibly does. Sent as a number, drawn by foe.js. */
export const POSES = ['', 'lookUp', 'film', 'applaud', 'waveHi', 'photo', 'statue', 'hidden', 'phoneCall', 'c_pickUp', 'readMap', 'c_shove', 'grab', 'a_toss', 'checkBag', 'patPockets', 'hail', 'bumpL', 'a_statueNod', 'a_statueWake', 'c_dustHands', 'talkA', 'dance', 'phone', 'a_lift', 'trip', 'point', 'h_bow'];
export const POSE = Object.fromEntries(POSES.map((p, i) => [p || 'none', i]));

export const modeOf = (h, r) => (r === 0 ? RING : h > r ? CHASE : FIND);
const SHARE = { 1: [1], 2: [1], 3: [1, 2], 4: [2, 1, 3] }; // hitmen among so many players, round after round, when nobody minds

/** players: [{ id, wish }], longest here first; wish 0 any, HIT, RUN. Returns [side, ...] in the same order. */
export function deal(round, players) {
  const n = players.length, S = players.map((p) => p.wish), h = S.filter((s) => s === HIT).length, r = S.filter((s) => s === RUN).length, any = n - h - r; if (n > 1 && h === n) return S;
  const L = SHARE[n] || [1], want = Math.max(1, Math.min(n - 1, Math.max(h, Math.min(h + any, L[round % L.length])))); let need = want - h; const out = S.slice();
  if (!any && r === n) { out[round % n] = HIT; return out; } // nobody wants to look: then they take turns
  for (let i = 0; i < n; i++) { const k = (round + i) % n; if (out[k] === 0) { out[k] = need > 0 ? HIT : RUN; need--; } } return out;
}

/** The numbers of a round. h hitmen, r runners. */
export function terms(mode, h, r) {
  if (mode === RING) return { mode, time: 240, head: 3, goal: h === 2 ? 4 : 5, hp: 1, cash: [40, 40], span: h > 2 ? 300 : 200, crowd: 12 };
  if (mode === CHASE) return { mode, time: 150, head: 9, flash: h > 2 ? 27 : 21, stay: 38, notice: 32, hp: h > 2 ? 4 : 3, cash: [20, 70], span: 470, pay: 10, crowd: 6 };
  return { mode, time: [0, 215, 275, 290][r], head: 7, jobs: [0, 3, 5, 7][r], spots: [0, 6, 8, 10][r], hp: r > 2 ? 1 : 2, cash: [40, 20], span: r > 1 ? 330 : 185, crowd: 11 };
}

/** One line for the card, the lobby and the clock. */
export const line = (h, r) => (r === 0 ? `${h} hitmen` : `${h} v ${r}`);

/** Moments: the screens show the street, and everybody looks. [seconds after the start, pose] */
export function moments(seed, time) { const q = rng(seed ^ 0x51ab), L = [], P = [1, 4, 2, 3, 5]; for (let t = 24 + q() * 10, i = Math.floor(q() * 5); t < time - 12; t += 34 + q() * 16, i++) L.push([t, P[i % 5]]); return L; }
export const MOMENT = { warn: .9, ask: 1.9, hold: 2.8 };

/** Being noticed (snitch.js). see / lose: from how far they notice you, and how far you have to get. one, each: how fast it rises for the first pair of eyes and for every other.
 *  alone, among, walk: how fast it goes away. call: seconds on the phone. rest, more, most: seconds of peace afterwards. spread: how far off the word is. */
export const SNITCH = { see: 13, lose: 19, one: .09, each: .028, alone: .12, among: .14, walk: .06, call: 5, blink: 1.1, rest: 26, more: 9, most: 55, again: 14, lid: .7, after: .15, spread: 8 };

/** Prices in the street. gear lasts one round; what is worn is yours for good (wear.js). */
export const GEAR = [
  { key: 'mag', name: 'Magazine', price: 15, side: HIT, about: '7 rounds' },
  { key: 'crack', name: 'Firecrackers', price: 25, side: 0, about: 'Sound like shots' },
  { key: 'vest', name: 'Vest', price: 60, side: RUN, about: 'One more hit' },
  { key: 'photo', name: 'New picture', price: 30, side: HIT, about: 'How they look now' },
  { key: 'clothes', name: 'New clothes', price: 45, side: 0, about: 'Old pictures are no use' },
];
export const PRICE = { tip: 35, lie: 25, feed: 60, dark: 30, ask: 12, hush: 15, swap: 20, food: 8 };
/** What the errands are: seconds, pose while busy, word on the glass. */
export const JOBS = [
  { key: 'case', name: 'Take the case', sec: 1.6, pose: 'c_pickUp' }, { key: 'phone', name: 'Answer the phone', sec: 4, pose: 'phoneCall' }, { key: 'photo', name: 'Take a photo', sec: 3.4, pose: 'photo' },
  { key: 'letter', name: 'Post the letter', sec: 1.8, pose: 'checkBag' }, { key: 'map', name: 'Read the map', sec: 3.6, pose: 'readMap' }, { key: 'meet', name: 'Talk to the contact', sec: 4, pose: 'talkA' },
];

/** Points of a player over a round, whichever side they were on when they earned them. */
export const points = (side, o) => (side === RUN && o.away ? 2 : 0) + (o.jobs || 0) + 2 * (o.got || 0) + (o.won ? 1 : 0);
