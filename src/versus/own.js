// SOMEBODY OF YOUR OWN. A person put together piece by piece: body, face, hair, clothes, bag. The design is a short word, one sign for every choice, so it fits in
// a message and in the browser's memory, and everybody at the party builds the same person from it. A word that comes in is read sign by sign: whatever it says,
// somebody proper comes out. The pieces are the ones the passers-by wear (game/looks.js), cut so that they fit over each other.
import { GEAR } from '../gear.js';
import { PAL } from '../style.js';
import { mix } from '../kit.js';
import { MAN, MAN_POSED, PEOPLE, WOMAN, WOMAN_POSED, headFor } from '../people.js';

const at = (L, i) => L[((i % L.length) + L.length) % L.length];
// ───────────────────────── colours, all from the city palette ─────────────────────────
const SKIN = [['Porcelain', mix(PAL.skinB, PAL.cream, .32)], ['Fair', mix(PAL.skinB, PAL.cream, .16)], ['Rosy', mix(mix(PAL.skinB, PAL.cream, .12), PAL.rust, .09)], ['Light', mix(PAL.skinB, PAL.skinA, .35)], ['Golden', mix(PAL.skinB, PAL.ochre, .14)], ['Olive', mix(PAL.skinA, PAL.ochre, .16)], ['Warm', PAL.skinA], ['Tan', mix(PAL.skinA, PAL.umber, .18)], ['Bronze', mix(mix(PAL.skinA, PAL.umber, .32), PAL.rust, .14)], ['Brown', mix(PAL.skinA, PAL.umber, .46)], ['Deep', mix(PAL.skinA, PAL.umber, .64)], ['Dark', mix(PAL.skinA, PAL.umber, .80)]];
const TONE = [['Black', mix(PAL.hairA, PAL.ink, .60)], ['Dark brown', PAL.hairA], ['Brown', mix(PAL.hairB, PAL.umber, .60)], ['Chestnut', mix(PAL.hairB, PAL.umber, .20)], ['Auburn', mix(PAL.hairB, PAL.rust, .45)], ['Ginger', mix(PAL.rust, PAL.ochre, .35)], ['Dark blond', mix(PAL.ochre, PAL.umber, .30)], ['Blond', mix(PAL.ochre, PAL.cream, .40)], ['Platinum', mix(PAL.cream, PAL.bone, .4)], ['Grey', mix(PAL.steel, PAL.bone, .30)], ['White', mix(PAL.bone, PAL.white, .6)], ['Wine', mix(PAL.oxblood, PAL.red, .20)], ['Rose', mix(PAL.red, PAL.cream, .52)], ['Blue', mix(PAL.denim, PAL.glassBlue, .35)], ['Sea green', mix(PAL.copper, PAL.glassTeal, .40)], ['Violet', mix(mix(PAL.denim, PAL.oxblood, .35), PAL.red, .12)]];
const CLOTH = [['Black', mix(PAL.ink, PAL.slate, .10)], ['Charcoal', mix(PAL.slate, PAL.soot, .55)], ['Slate', PAL.slate], ['Grey', mix(PAL.steel, PAL.bone, .22)], ['White', PAL.white], ['Cream', PAL.cream], ['Sand', mix(PAL.sand, PAL.cream, .30)], ['Camel', PAL.camel], ['Brown', mix(PAL.umber, PAL.sand, .20)], ['Dark brown', PAL.umber], ['Rust', PAL.rust], ['Orange', mix(PAL.rust, PAL.cab, .38)], ['Yellow', mix(PAL.cab, PAL.ochre, .35)], ['Lemon', mix(PAL.cab, PAL.cream, .45)], ['Red', mix(PAL.red, PAL.oxblood, .22)], ['Coral', mix(PAL.red, PAL.cream, .38)], ['Rose', mix(mix(PAL.red, PAL.cream, .60), PAL.sand, .15)], ['Wine', mix(PAL.oxblood, PAL.red, .22)], ['Plum', mix(mix(PAL.oxblood, PAL.denim, .42), PAL.ink, .08)], ['Lilac', mix(mix(mix(PAL.denim, PAL.oxblood, .35), PAL.red, .12), PAL.white, .16)], ['Navy', mix(PAL.navy, PAL.slate, .10)], ['Denim', PAL.denim], ['Blue', mix(PAL.denim, PAL.glassBlue, .45)], ['Sky', mix(mix(PAL.denim, PAL.steel, .30), PAL.white, .08)], ['Teal', mix(PAL.copper, PAL.glassTeal, .55)], ['Mint', mix(PAL.copper, PAL.cream, .45)], ['Copper', PAL.copper], ['Green', mix(PAL.bottle, PAL.copper, .20)], ['Olive', mix(PAL.bottle, PAL.ochre, .32)], ['Moss', mix(mix(PAL.bottle, PAL.ochre, .45), PAL.sand, .30)]];
const EYES = [['Brown', mix(PAL.umber, PAL.rust, .30)], ['Dark', mix(PAL.umber, PAL.ink, .25)], ['Hazel', mix(PAL.umber, PAL.ochre, .38)], ['Green', mix(PAL.bottle, PAL.copper, .40)], ['Blue', mix(PAL.slate, PAL.glassBlue, .40)], ['Light blue', mix(PAL.glassBlue, PAL.cream, .32)], ['Grey', mix(PAL.steel, PAL.slate, .4)]];
const LIPS = [['Bare', null], ['Rose', mix(PAL.red, PAL.skinB, .55)], ['Coral', mix(PAL.red, PAL.rust, .45)], ['Red', mix(PAL.red, PAL.oxblood, .25)], ['Wine', mix(PAL.oxblood, PAL.red, .20)], ['Plum', mix(PAL.oxblood, PAL.navy, .35)]];

// ───────────────────────── shapes ─────────────────────────
const FORM = ['oval', 'broad', 'narrow', 'square', 'round', 'long', 'heart', 'wide', 'strong', 'snub', 'lean', 'gentle', 'heavy', 'soft', 'aquiline', 'hawk'], AGE = [['Young', .02], ['Grown up', .28], ['Older', .58], ['Old', .92]];
const BUILD = [['Slim', { limb: .93, neck: .95, bulk: -.001, belly: 0, box: 0, hand: { fat: .93, long: 1.04 } }], ['Medium', { limb: 1, neck: 1, bulk: 0, belly: 0, box: 0, hand: {} }], ['Strong', { limb: 1.07, neck: 1.10, bulk: .004, belly: 0, box: .004, hand: { width: 1.06, fat: 1.04, bone: .4 } }], ['Round', { limb: 1.06, neck: 1.08, bulk: .004, belly: .026, box: .010, hand: { fat: 1.08 } }], ['Stout', { limb: 1.11, neck: 1.14, bulk: .008, belly: .046, box: .018, hand: { fat: 1.14, width: 1.06 } }]];
const TALL = [['Short', .94], ['Medium', .98], ['Tall', 1.02], ['Very tall', 1.05]];
// what it is called, the style; a word after it is a piece of cloth on the head, in the second colour
const HAIR = {
  man: [['Side parting', 'part'], ['Quiff', 'quiff'], ['Fringe', 'fringe'], ['Cropped', 'crop'], ['Bald', 'bald'], ['Thinning', 'thin'], ['Curls', 'curls'], ['Big curls', 'cloud'], ['Flat top', 'high'], ['Cornrows', 'rows'], ['Locs', 'locs'], ['Spiky', 'wild'], ['Topknot', 'topknot'], ['Ponytail', 'pony'], ['Long', 'long'], ['Turban', 'crop', { hat: 'turban' }], ['Round cap', 'crop', { hat: 'round' }], ['Headband', 'fringe', { hat: 'band' }]],
  woman: [['Bob', 'bob'], ['Bun', 'bun'], ['Ponytail', 'pony'], ['Topknot', 'topknot'], ['Long', 'long'], ['Braid', 'braid'], ['Short parting', 'part'], ['Short curls', 'curls'], ['Big curls', 'cloud'], ['Cornrows', 'rows'], ['Locs', 'locs'], ['Spiky', 'wild'], ['Quiff', 'quiff'], ['Cropped', 'crop'], ['Bald', 'bald'], ['Headscarf', 'bob', { headscarf: true }], ['Headband', 'pony', { hat: 'band' }]],
};
const BEARD = [['None', {}], ['Stubble', { stubble: .34 }], ['Short beard', { beard: .0055 }], ['Beard', { beard: .0100, moustache: true }], ['Full beard', { beard: .0150, moustache: true }], ['Moustache', { moustache: true, stubble: .08 }]];
const GLASS = [['None', {}], ['Black frames', { glasses: 'clear', frames: PAL.ink }], ['Brown frames', { glasses: 'clear', frames: PAL.umber }], ['Red frames', { glasses: 'clear', frames: PAL.oxblood }], ['Gold frames', { glasses: 'clear', frames: PAL.ochre }], ['Steel frames', { glasses: 'clear', frames: PAL.steel }], ['Sunglasses', { glasses: 'dark' }]];
/** c = the colour, d = the second one, p = a darker c for edges. */
const TOPS = {
  man: [
    ['Overcoat', (c, d) => ({ cloth: c, lapel: mix(c, PAL.slate, .14), lining: d, neckwear: 'tie', tie: d })], ['Coat, roll-neck', (c, d) => ({ cloth: c, lapel: mix(c, PAL.ink, .10), lining: PAL.soot, neckwear: 'roll', shirt: d, hem: .640 })], ['Long coat, scarf', (c, d) => ({ cloth: c, lapel: mix(c, PAL.slate, .14), lining: PAL.oxblood, neckwear: 'scarf', scarf: d, hem: .560 })],
    ['Suit and tie', (c, d) => ({ cloth: c, lapel: mix(c, PAL.ink, .16), lining: PAL.navy, neckwear: 'tie', tie: d, shirt: PAL.white, hem: .800 })], ['Jacket, open collar', (c, d) => ({ cloth: c, lapel: mix(c, PAL.ink, .14), lining: PAL.copper, neckwear: 'open', shirt: d, hem: .800 })],
    ['Bomber jacket', (c, d, p) => ({ cut: 'zip', cloth: c, trim: p, zip: PAL.steel, lining: d, band: d, hem: .866, bulk: .010, cinch: .015, collar: 'rib', pockets: 'slant' })], ['College jacket', (c, d, p) => ({ cut: 'zip', cloth: c, sleeves: d, trim: d, zip: d, lining: PAL.soot, band: p, hem: .864, bulk: .010, cinch: .014, collar: 'rib', pockets: 'slant' })],
    ['Puffer jacket', (c, d, p) => ({ cut: 'zip', cloth: c, trim: p, zip: d, lining: d, hem: .865, bulk: .018, cinch: .014, quilt: .011, collar: 'stand', pockets: 'slant' })], ['Parka', (c, d, p) => ({ cut: 'zip', cloth: c, trim: p, lining: d, hem: .730, bulk: .010, box: .014, collar: 'stand', collarCol: d, pockets: 'cargo' })],
    ['Jacket over hoodie', (c, d, p) => ({ cut: 'zip', cloth: c, trim: p, lining: PAL.soot, hem: .872, collar: 'hood', hoodCol: d, under: d, pockets: 'slant' })], ['Denim style jacket', (c, d, p) => ({ cut: 'zip', cloth: c, trim: p, zip: PAL.copper, lining: PAL.bone, hem: .868, collar: 'shirt', under: d, pockets: 'chest' })], ['Track top', (c, d) => ({ cut: 'zip', cloth: c, sleeves: d, trim: d, zip: PAL.white, lining: PAL.navy, hem: .868, collar: 'stand', pockets: 'slant' })],
    ['Gilet over shirt', (c, d, p) => ({ cut: 'zip', cloth: c, sleeves: d, trim: p, lining: PAL.camel, hem: .845, bulk: .012, quilt: .008, collar: 'shirt', collarCol: d, under: PAL.bone, pockets: 'slant' })], ['Hoodie', (c, d, p) => ({ cut: 'pull', cloth: c, lining: PAL.ink, hem: .852, bulk: .012, cinch: .010, collar: 'hood', pouch: true, cord: d, under: d, band: p })], ['Hoodie, hood up', (c, d, p) => ({ cut: 'pull', cloth: c, lining: PAL.steel, hem: .850, bulk: .012, cinch: .010, collar: 'hood', hoodUp: c, pouch: true, cord: d, under: d, band: p })],
    ['Jumper', (c, d) => ({ cut: 'pull', cloth: c, lining: PAL.bone, band: d, hem: .850, bulk: .006, collar: 'crew' })], ['Striped jumper', (c, d) => ({ cut: 'pull', cloth: c, stripes: [d, .046], lining: PAL.bone, band: d, hem: .850, bulk: .006, collar: 'crew' })], ['V-neck jumper', (c, d, p) => ({ cut: 'pull', cloth: c, lining: PAL.umber, band: p, hem: .850, collar: 'vee', under: d })], ['Roll-neck jumper', (c, d, p) => ({ cut: 'pull', cloth: c, lining: PAL.soot, band: p, hem: .850, collar: 'roll' })], ['Two-colour jumper', (c, d) => ({ cut: 'pull', cloth: c, sleeves: d, lining: PAL.bone, band: d, hem: .850, bulk: .006, collar: 'crew' })],
    ['Long shirt, waistcoat', (c, d, p) => ({ cut: 'zip', cloth: c, trim: p, zip: PAL.ochre, sleeves: d, lining: d, hem: .520, box: .012, waist: .860, skirt: d, waistCol: p, collar: 'stand', collarCol: d, pockets: 'slant' })], ['Work vest', (c, d, p) => ({ cut: 'zip', cloth: c, sleeves: d, trim: p, lining: PAL.soot, hem: .850, bulk: .010, collar: 'shirt', collarCol: d, under: PAL.steel, pockets: 'none', bands: mix(PAL.steel, PAL.bone, .4) })],
  ],
  woman: [
    ['Belted coat', (c, d) => ({ cloth: c, lining: PAL.cream, roll: d, hem: .510 })], ['Belted short coat', (c, d) => ({ cloth: c, lining: PAL.soot, roll: d, belt: d, hem: .640 })],
    ['Raincoat', (c, d, p) => ({ cut: 'zip', cloth: c, trim: p, zip: d, lining: d, hem: .580, box: .018, collar: 'hood', hoodCol: c, under: d, pockets: 'cargo' })], ['Long puffer coat', (c, d, p) => ({ cut: 'zip', cloth: c, trim: p, zip: d, lining: PAL.soot, hem: .560, bulk: .014, box: .024, quilt: .010, collar: 'stand', pockets: 'slant' })],
    ['Bomber jacket', (c, d, p) => ({ cut: 'zip', cloth: c, trim: p, zip: PAL.steel, lining: d, band: d, hem: .818, bulk: .010, box: .016, cinch: .010, collar: 'rib', pockets: 'slant' })], ['College jacket', (c, d, p) => ({ cut: 'zip', cloth: c, sleeves: d, trim: d, zip: d, lining: PAL.soot, band: p, hem: .816, bulk: .010, box: .016, cinch: .010, collar: 'rib', pockets: 'slant' })],
    ['Puffer jacket', (c, d, p) => ({ cut: 'zip', cloth: c, trim: p, zip: d, lining: d, hem: .812, bulk: .015, box: .020, cinch: .010, quilt: .010, collar: 'stand', pockets: 'slant' })], ['Parka', (c, d, p) => ({ cut: 'zip', cloth: c, trim: p, lining: d, hem: .690, bulk: .010, box: .022, collar: 'hood', hoodCol: c, under: d, pockets: 'cargo' })],
    ['Jacket over hoodie', (c, d, p) => ({ cut: 'zip', cloth: c, trim: p, lining: PAL.bone, hem: .826, box: .018, collar: 'hood', hoodCol: d, under: d, pockets: 'slant' })], ['Denim style jacket', (c, d, p) => ({ cut: 'zip', cloth: c, trim: p, zip: PAL.copper, lining: PAL.bone, hem: .826, box: .016, collar: 'shirt', under: d, pockets: 'chest' })], ['Track top', (c, d) => ({ cut: 'zip', cloth: c, sleeves: d, trim: d, zip: PAL.white, lining: PAL.soot, hem: .822, collar: 'stand', pockets: 'none' })],
    ['Blazer, white collar', (c, d, p) => ({ cut: 'zip', cloth: c, trim: p, zip: PAL.ochre, lining: PAL.oxblood, hem: .790, collar: 'shirt', collarCol: d, under: d, pockets: 'slant' })], ['Hoodie', (c, d, p) => ({ cut: 'pull', cloth: c, lining: PAL.navy, band: p, hem: .808, bulk: .010, box: .016, collar: 'hood', pouch: true, cord: d, under: d })], ['Hoodie, hood up', (c, d, p) => ({ cut: 'pull', cloth: c, lining: PAL.navy, band: p, hem: .808, bulk: .010, box: .016, collar: 'hood', hoodUp: c, pouch: true, cord: d, under: d })],
    ['Jumper', (c, d) => ({ cut: 'pull', cloth: c, lining: PAL.bone, band: d, hem: .806, box: .010, collar: 'crew' })], ['Striped jumper', (c, d) => ({ cut: 'pull', cloth: c, stripes: [d, .042], lining: PAL.bone, band: d, hem: .812, bulk: .008, box: .012, collar: 'crew' })], ['V-neck jumper', (c, d, p) => ({ cut: 'pull', cloth: c, lining: PAL.bone, band: p, hem: .812, box: .010, collar: 'vee', under: d })], ['Roll-neck jumper', (c, d, p) => ({ cut: 'pull', cloth: c, lining: PAL.soot, band: p, hem: .812, box: .008, collar: 'roll' })], ['Two-colour jumper', (c, d) => ({ cut: 'pull', cloth: c, sleeves: d, lining: PAL.bone, band: d, hem: .806, box: .010, collar: 'crew' })],
    ['Dress', (c, d) => ({ cut: 'pull', straight: true, cloth: c, lining: PAL.soot, hem: .452, box: -.004, waist: 1.000, skirt: c, waistCol: d, waistBand: .026, collar: 'vee', band: d, dress: true })], ['Work vest', (c, d, p) => ({ cut: 'zip', cloth: c, sleeves: d, trim: p, lining: PAL.soot, hem: .800, box: .016, collar: 'stand', collarCol: d, pockets: 'none', bands: mix(PAL.steel, PAL.bone, .4) })],
  ],
};
const LEGS = { man: [['Jeans', (c) => ({ trousers: c, jeans: true })], ['Trousers', (c) => ({ trousers: c, jeans: false })]], woman: [['Trousers', (c) => ({ trousers: c })], ['Long skirt', (c, L) => (L.dress ? { trousers: c } : { hem: .452, waist: Math.max(.800, (L.hem || 0) + .004), skirt: c, trousers: mix(c, PAL.ink, .6), box: Math.min(L.box || 0, .016), cinch: 0, pockets: L.cut === 'zip' && L.pockets === 'cargo' ? 'none' : L.pockets })]] };
const FEET = { man: [['Trainers', (c) => ({ trainers: c, sole: PAL.white })], ['Trainers, dark sole', (c) => ({ trainers: c, sole: PAL.ink })], ['Shoes', (c) => ({ shoes: c })]], woman: [['Trainers', (c) => ({ trainers: c, sole: PAL.white })], ['Trainers, dark sole', (c) => ({ trainers: c, sole: PAL.ink })], ['Boots', (c) => ({ boots: c })]] };
const CARRY = [['Nothing', () => ({})], ['Backpack', (c) => ({ pack: c })], ['Messenger bag', (c) => ({ satchel: c })], ['Handbag', (c) => ({ handbag: c })], ['Bag and umbrella', (c) => ({ handbag: PAL.soot, umbrella: c })], ['Headphones', (c) => ({ phones: c })], ['Scarf', (c) => ({ scarf: c })], ['Camera', () => ({ camera: true })], ['Guitar case', (c) => ({ guitar: c })], ['Name card', (c) => ({ card: c })], ['Stethoscope', () => ({ stetho: true })], ['Apron', (c) => ({ apron: c })], ['Tool belt', () => ({ tools: true })], ['Backpack, headphones', (c) => ({ pack: c, phones: PAL.bone })], ['Backpack, camera', (c) => ({ pack: c, camera: true })], ...GEAR.map(([n, k]) => [n, (c) => ({ gear: k, gearCol: c })])];
const GLOVE = [['None', null], ...CLOTH.filter(([n]) => /^(Black|Dark brown|Cream|Red|Navy|Grey)$/.test(n))];

// ───────────────────────── the choices, in the order in which the word spells them ─────────────────────────
const same = (L) => () => L, sexed = (T) => (s) => T[s], sex = (d) => (d[0] % 2 ? 'woman' : 'man');
const FIELDS = [
  ['sex', 'Body', same([['Man'], ['Woman']])], ['build', 'Build', same(BUILD)], ['tall', 'Height', same(TALL)], ['skin', 'Skin', same(SKIN), 1], ['form', 'Face', same(FORM.map((n, i) => [`Face ${i + 1}`, n]))], ['age', 'Age', same(AGE)], ['eyes', 'Eyes', same(EYES), 1], ['beard', 'Beard', (s) => (s === 'man' ? BEARD : LIPS)], ['glass', 'Glasses', same(GLASS)],
  ['hair', 'Hair', sexed(HAIR)], ['tone', 'Colour', same(TONE), 1], ['tips', 'Highlights', same(TONE), 1], ['top', 'Top', sexed(TOPS)], ['topA', 'Colour', same(CLOTH), 1], ['topB', 'Second', same(CLOTH), 1], ['legs', 'Legs', sexed(LEGS)], ['legsA', 'Colour', same(CLOTH), 1], ['feet', 'Shoes', sexed(FEET)], ['feetA', 'Colour', same(CLOTH), 1], ['carry', 'With', same(CARRY)], ['carryA', 'Colour', same(CLOTH), 1], ['gloves', 'Gloves', same(GLOVE), 1],
];
const NO = Object.fromEntries(FIELDS.map(([k], i) => [k, i])), SIGN = '0123456789abcdefghijklmnopqrstuvwxyz', WORD = new RegExp(`^x[0-9a-z]{${FIELDS.length}}$`);
/** The pages of the wardrobe. */
export const PAGES = [['Body', ['sex', 'build', 'tall', 'skin']], ['Face', ['form', 'age', 'eyes', 'beard', 'glass']], ['Hair', ['hair', 'tone', 'tips']], ['Top', ['top', 'topA', 'topB', 'carry', 'carryA']], ['Legs', ['legs', 'legsA', 'feet', 'feetA', 'gloves']]];
/** One row: { name, list: [[word, colour]], chips }. */
export const row = (key, d) => { const [, name, of, chips] = FIELDS[NO[key]], s = sex(d), lips = key === 'beard' && s === 'woman'; return { name: lips ? 'Lips' : name, list: of(s), chips: !!chips || lips }; };
export const get = (d, key) => d[NO[key]];
/** The same person with one thing changed. Another body keeps what it can. */
export const set = (d, key, i) => { const o = d.slice(); o[NO[key]] = i; return settle(o); };
const settle = (d) => FIELDS.map(([, , of], i) => { const n = of(sex(d)).length, v = d[i] | 0; return ((v % n) + n) % n; });

/** Whether changing this shows at all on somebody who looks like this: a bag's colour without a bag does not. */
export const shows = (d, key) => { const a = JSON.stringify(lookOf(d)); return [1, 2].some((n) => JSON.stringify(lookOf(set(d, key, get(d, key) + n))) !== a); };

export const isOwn = (v) => typeof v === 'string' && WORD.test(v);
export const spell = (d) => 'x' + settle(d).map((v) => SIGN[v]).join('');
export const read = (word) => settle([...word.slice(1)].map((c) => SIGN.indexOf(c)));
/** Somebody at random, dressed with some sense: quiet trousers, a bag now and then. */
export function anybody(R = Math.random, keep = null) {
  const n = (k) => Math.floor(R() * k), quiet = [0, 1, 2, 7, 8, 9, 20, 21, 27, 28, 6], s = keep ? keep[0] : n(2), d = [s, n(4) ? n(3) : 3 + n(2), n(4), n(SKIN.length), n(16), n(5) ? n(2) : 2 + n(2), n(EYES.length), s ? (n(2) ? n(6) : 0) : n(6), n(5) ? 0 : 1 + n(6), n(HAIR[s ? 'woman' : 'man'].length), n(6) ? n(9) : n(16), 0, n(TOPS[s ? 'woman' : 'man'].length), n(30), n(30), s ? +(n(4) === 0) : +(n(3) === 0), at(quiet, n(99)), n(3), n(3) ? at([0, 4, 5, 9, 8], n(99)) : n(30), n(3) ? 0 : 1 + n(CARRY.length - 1), n(30), n(6) ? 0 : n(7)];
  if (d[NO.age] === 3) d[NO.tone] = 9 + n(2); else if (d[NO.skin] > 8 && n(5)) d[NO.tone] = n(3); d[NO.tips] = n(4) ? d[NO.tone] : n(16); if (d[NO.topB] === d[NO.topA]) d[NO.topB] = (d[NO.topB] + 5) % 30; return settle(d);
}

// ───────────────────────── from the word to the person ─────────────────────────
export function lookOf(d) {
  const s = sex(d), man = s === 'man', v = (k) => at(FIELDS[NO[k]][2](s), get(d, k))[1], c = v('topA'), e = v('topB'), skin = v('skin'), tone = v('tone'), old = v('age'), B = v('build'), L = TOPS[s][get(d, 'top')][1](c, e, mix(c, PAL.ink, .28)), extra = v('carry')(v('carryA')), piece = HAIR[s][get(d, 'hair')], beard = man ? v('beard') : {}, shy = get(d, 'tips') === get(d, 'tone');
  Object.assign(L, { skin, hair: tone, hairAlt: shy ? mix(tone, PAL.umber, .30) : v('tips'), hairStyle: piece[1], limb: B.limb, neck: B.neck, hand: { ...B.hand, ...(old > .8 ? { bone: 1 } : {}) } }, v('legs')(v('legsA'), L), v('feet')(v('feetA')), v('glass'));
  const wide = man ? 1 : .72; L.bulk = (L.bulk || 0) + B.bulk; L.box = (L.box || 0) + B.box * (L.skirt != null ? .5 : 1); if (B.belly) L.belly = (L.belly || 0) + B.belly * wide;
  if (piece[2]) { if (piece[2].headscarf) { L.headscarf = e; delete L.hoodUp; } else { L.hat = piece[2].hat; L.hatCol = e; L.hatTrim = mix(e, PAL.ink, .25); if (L.hoodUp != null) { delete L.hoodUp; } } }
  if (L.hoodUp != null) L.hairStyle = 'crop'; // under a hood it lies flat
  // What goes round the neck or over the ears needs the room to itself.
  if (extra.scarf != null) { if (man && !L.cut) { L.neckwear = 'scarf'; L.scarf = extra.scarf; } else if (!man && !L.cut) L.roll = extra.scarf; else { L.scarf = extra.scarf; delete L.hoodUp; if (L.collar === 'hood') L.collar = L.cut === 'zip' ? 'stand' : 'crew'; } } else if (extra.phones != null && (L.hoodUp != null || L.headscarf != null || L.hat === 'turban')) { const { phones, ...rest } = extra; Object.assign(L, rest); } else Object.assign(L, extra);
  const { stubble = 0, ...hairy } = beard; if (beard.beard || beard.moustache) L.beardCol = tone; Object.assign(L, hairy); if (v('gloves') != null) L.gloves = v('gloves');
  const brow = tone === undefined ? null : get(d, 'tone') > 6 && get(d, 'tone') !== 9 && get(d, 'tone') !== 10 ? mix(tone, PAL.umber, get(d, 'tone') > 10 ? .75 : .42) : null, form = get(d, 'form');
  L.face = { base: FORM[form], seed: 611 + form * 13, age: old, iris: v('eyes'), ...(stubble ? { stubble } : { stubble: man && !beard.beard ? .03 : 0 }), ...(brow != null ? { browCol: brow } : {}), ...(!man && v('beard') != null ? { lip: v('beard') } : {}) }; delete L.dress; if (L.gear) L.hairLen = .085; return L; // hair and what is on the back do not share a place
}
/** The kind of a word, with its place in PEOPLE. Never in LOOKS: nobody is dealt it, and it is never the target. */
export function kindFor(word) {
  const d = read(word), base = sex(d), kind = `${base}#${spell(d)}`; if (!PEOPLE[kind]) register(kind, base, lookOf(d), TALL[get(d, 'tall')][1]); return kind;
}
/** Puts somebody who is not in the wardrobe of game/looks.js into PEOPLE. */
export function register(kind, base, look, size = 1, jog = false) { const P = PEOPLE[base]; PEOPLE[kind] = { bones: P.bones, clips: P.clips, stride: P.stride, build: (lod) => P.build(lod, look), cap: 24, size, look, jog, own: true }; }

// ───────────────────────── hair under something ─────────────────────────
// A hat is modelled once, round one head. seat() says how that head differs from this one, and press() lays the hair (and the bow of headphones) where the hat leaves room for it:
// smooth under a crown, a groove under a band, and as loose as ever everywhere else. Whoever wears a hat is therefore somebody of their own, made when first seen (Crowd.want).
const seats = new Map(), looks = (kind) => PEOPLE[kind]?.look || LOOKED.get(kind) || {}, LOOKED = new Map();
/** The looks of game/looks.js, which are not kept in PEOPLE. */
export const lookedLike = (kind, look) => LOOKED.set(kind, look);
/** Where things for the head go on somebody: head units k and z0 (joint = the bone of the head), the hat's own scale and place. */
export function seat(kind) {
  let s = seats.get(kind); if (s) return s; const look = looks(kind), her = kind.startsWith('woman'), D = her ? WOMAN : MAN, H = headFor(D, look), k = D.headS * (look.headK ?? 1), z0 = D.headZ + .006, v = .165, f = H.form(HALF, v)[2] * k + z0, b = H.form(-HALF, v)[2] * k + z0, w = H.form(0, v)[0] * k, top = H.form(0, .2355)[1] * k - .030;
  const big = (her ? .90 : 1) * (look.headK ?? 1), sx = Math.max(big, w / .0785), sz = (f - b) / .2050, sy = big; seats.set(kind, s = { H, k, z0, her, hat: { s: [sx, sy, sz], p: [0, top - .2320 * sy - (her ? .004 : 0), (f + b) / 2 - .0305 * sz] } }); return s;
}
const HALF = Math.PI / 2, LINE = .132, TOP = .249;
/** Room for the hair at (x, y, z) of the hat's own head: gives the point back, moved if it has to be. */
const ROOM = {
  dome(p) { const x = p[0] / .1055, z = (p[2] - .028) / .1190, r = Math.hypot(x, z); if (p[1] < LINE) { const k = soft(r, 1 + (LINE - p[1]) * 11); p[0] *= k; p[2] = .028 + (p[2] - .028) * k; return; } const t = (p[1] - LINE) / (TOP - LINE), g = (r ** 2.7 + t ** 2.7) ** (1 / 2.7), k = soft(g, 1); p[0] *= k; p[2] = .028 + (p[2] - .028) * k; p[1] = LINE + (p[1] - LINE) * k; },
  ring(p) { const x = p[0] / .1075, z = (p[2] - .025) / .1220, r = Math.hypot(x, z), k = soft(r, 1 + Math.max(0, .148 - p[1], p[1] - .206) * 9); p[0] *= k; p[2] = .025 + (p[2] - .025) * k; },
  band(p) { const y = Math.max(0, p[1] - .115), x = p[0] / .1060, r = Math.hypot(x, y / .1350), k = soft(r, 1 + Math.max(0, Math.abs(p[2] - .018) - .011) * 9 + Math.max(0, .100 - p[1]) * 9); p[0] *= k; if (y) p[1] = .115 + y * k; },
};
/** How much shorter r has to be to stay under m. It gives way little by little, so that what lay outside still lies outside. */
const soft = (r, m) => { const a = m * .90; return r <= a ? 1 : (a + (m - a) * (1 - Math.exp(-(r - a) / (m - a)))) / r; };
function press(b, D, kind, how) {
  const { hat: { s, p } } = seat(kind), J = D.bones.find((q) => q.name === 'head').pos, I = [3, 4], P = b.P.a, S = b.S.a, q = [0, 0, 0], room = ROOM[how];
  for (let i = 0, n = b.P.n / 3; i < n; i++) { if (!I.includes(S[i * 4]) || P[i * 3 + 1] < J[1] + .02) continue; for (let c = 0; c < 3; c++) q[c] = (P[i * 3 + c] - J[c] - p[c]) / s[c]; room(q); for (let c = 0; c < 3; c++) P[i * 3 + c] = q[c] * s[c] + p[c] + J[c]; } return b;
}
/** The same person with something on the head. how: 'dome' (a hat that goes over the hair), 'ring' (a wreath, a crown), 'band' (from ear to ear). Close-cropped heads need nothing. */
export function under(kind, how) {
  const P = PEOPLE[kind], L = looks(kind), style = L.hairStyle ?? (kind.startsWith('woman') ? 'bob' : 'part'); if (!P || !ROOM[how] || L.phones == null && /^(bald|crop|thin)$/.test(style)) return kind; const name = `${kind}-${how}`; if (PEOPLE[name]) return name;
  const base = kind.split(/[#~]/)[0], B = PEOPLE[base], D = base === 'woman' ? WOMAN_POSED : MAN_POSED, low = /^(bun|pony|topknot)$/.test(style) && (how === 'dome' || how === 'ring' && style !== 'topknot'), look = { ...L, ...(low ? { hatted: true } : {}) };
  PEOPLE[name] = { ...P, build: (lod) => press(B.build(lod, look), D, kind, how), look, cap: 24, own: true, few: true }; return name;
}
/** The word of a kind made here, or null. */
export const wordOf = (kind) => { const w = kind.slice(kind.indexOf('#') + 1).replace(/-(dome|ring|band)$/, ''); return isOwn(w) ? w : null; };
