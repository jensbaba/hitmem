// SMALL SIGNS ON THE GLASS. One line, one weight, drawn in a square of 24. A button wears the sign of what it would do now, so a thumb finds it without reading.
// f: these pieces are filled, everything else is a line.
const SIGNS = {
  // buttons
  gun: { f: 'M2.5 7.5h18.2v4.2h-7.6l-1.3 3.2H8.9l-1.3 5.4H3.8l1.4-8.6H2.5z' },
  fire: { d: 'M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5M18.5 12a6.5 6.5 0 1 1-13 0a6.5 6.5 0 0 1 13 0', f: 'M13.3 12a1.3 1.3 0 1 1-2.6 0a1.3 1.3 0 0 1 2.6 0' },
  picture: { d: 'M5 2.8h14v18.4H5zM8 17.2c.3-2.6 1.8-3.9 4-3.9s3.7 1.3 4 3.9', f: 'M14.6 9a2.6 2.6 0 1 1-5.2 0a2.6 2.6 0 0 1 5.2 0' },
  use: { d: 'M9 13.2V5.1a1.6 1.6 0 0 1 3.2 0v5.6l5 1.1a2 2 0 0 1 1.6 2.3l-1.1 6.4H10.3l-4.1-5.5a1.5 1.5 0 0 1 2.3-1.9z' },
  point: { d: 'M12 21.3c-4.3-4.3-6.5-7.9-6.5-11a6.5 6.5 0 0 1 13 0c0 3.1-2.2 6.7-6.5 11z', f: 'M14.3 10.2a2.3 2.3 0 1 1-4.6 0a2.3 2.3 0 0 1 4.6 0' },
  drive: { d: 'M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0M3.3 10.4c5-2 12.4-2 17.4 0M12 14.4V21M9.5 13l-5 4M14.5 13l5 4', f: 'M14.5 12.3a2.5 2.5 0 1 1-5 0a2.5 2.5 0 0 1 5 0' },
  horn: { d: 'M3.5 9.7v4.6h3.3l6.7 4V5.7l-6.7 4zM16.7 9.2a4.2 4.2 0 0 1 0 5.6M19.3 6.6a7.7 7.7 0 0 1 0 10.8' },
  view: { d: 'M2.5 12c2.7-4.2 5.8-6.2 9.5-6.2s6.8 2 9.5 6.2c-2.7 4.2-5.8 6.2-9.5 6.2S5.2 16.2 2.5 12z', f: 'M14.8 12a2.8 2.8 0 1 1-5.6 0a2.8 2.8 0 0 1 5.6 0' },
  out: { d: 'M13 3.5H5v17h8M10 12h10.5M16.5 7.8l4.2 4.2l-4.2 4.2' },
  skip: { d: 'M5 5.5l6.5 6.5L5 18.5M12.5 5.5L19 12l-6.5 6.5' },
  push: { d: 'M3 12h10.5M9.5 7.5L14 12l-4.5 4.5M19 4.5v15' },
  walk: { d: 'M12 3.5v17M3.5 12h17M9.5 6L12 3.5L14.5 6M9.5 18l2.5 2.5l2.5-2.5M6 9.5L3.5 12L6 14.5M18 9.5l2.5 2.5l-2.5 2.5' },
  shuffle: { d: 'M3 7h3.5c5 0 5.5 10 10.5 10h4M3 17h3.5c2 0 3.3-1.6 4.4-3.6M13.4 10.6C14.3 8.6 15.4 7 17 7h4M18 4l3 3l-3 3M18 14l3 3l-3 3' },
  // what you wear, and what is for sale
  look: { d: 'M4.5 21c.5-4.6 3.2-7 7.5-7s7 2.4 7.5 7M16 7.5a4 4 0 1 1-8 0a4 4 0 0 1 8 0' },
  body: { d: 'M14.6 4.9a2.6 2.6 0 1 1-5.2 0a2.6 2.6 0 0 1 5.2 0M8 21.5v-6.8L6.6 13V10.6c0-1.2.8-1.9 2-1.9h6.8c1.2 0 2 .7 2 1.9V13L16 14.7v6.8M12 15.5v6' },
  head: { d: 'M12 21c-4 0-6.6-4-6.6-9.2C5.4 6.3 8 3.2 12 3.2s6.6 3.1 6.6 8.6C18.6 17 16 21 12 21zM9.3 16.3c1.7 1.2 3.7 1.2 5.4 0', f: 'M10.4 11.2a1.1 1.1 0 1 1-2.2 0a1.1 1.1 0 0 1 2.2 0M15.8 11.2a1.1 1.1 0 1 1-2.2 0a1.1 1.1 0 0 1 2.2 0' },
  hair: { d: 'M3 6.5h18v4.5H3zM5.2 11v6.5M8.6 11v6.5M12 11v6.5M15.4 11v6.5M18.8 11v6.5' },
  legs: { d: 'M7 3h10l1.5 18h-4.6L12 9.5L10.1 21H5.5zM7 6.5h10' },
  zoom: { d: 'M17 10.5a6.5 6.5 0 1 1-13 0a6.5 6.5 0 0 1 13 0M15.3 15.3L21 21M7.8 10.5h5.4M10.5 7.8v5.4' },
  light: { d: 'M16 12a4 4 0 1 1-8 0a4 4 0 0 1 8 0M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8' },
  hat: { d: 'M2.5 16.5c2.8 1.5 6 2.2 9.5 2.2s6.7-.7 9.5-2.2M6.5 17.5l1-9.2C7.7 6 9.3 5 12 6c2.7-1 4.3 0 4.5 2.3l1 9.2M7 13.5c3.3 1 6.7 1 10 0' },
  face: { d: 'M10.3 13a3.7 3.7 0 1 1-7.4 0a3.7 3.7 0 0 1 7.4 0M21.1 13a3.7 3.7 0 1 1-7.4 0a3.7 3.7 0 0 1 7.4 0M10.3 12.4c1-.9 2.4-.9 3.4 0M3 12l1.5-5M21 12l-1.5-5' },
  glove: { d: 'M7.5 21v-5L4.2 11.4a1.5 1.5 0 0 1 2.4-1.8L8 11.2V5a1.4 1.4 0 0 1 2.8 0v4V3.9a1.4 1.4 0 0 1 2.8 0V9V5a1.4 1.4 0 0 1 2.8 0v4.6V7.3a1.3 1.3 0 0 1 2.6 0V14c0 1.5-.9 2.6-2 3.5V21zM7.5 18h9.5' },
  mag: { d: 'M7.5 8.5h9l1.5 12H9zM8.5 8.5V5c0-1.5 1.5-2.5 3.5-2.5S15.5 3.5 15.5 5v3.5M8.3 13h8.7M8.7 16.7h8.9' },
  crack: { d: 'M12 2.5l1.8 5.6l5.1-3l-3 5.1l5.6 1.8l-5.6 1.8l3 5.1l-5.1-3L12 21.5l-1.8-5.6l-5.1 3l3-5.1L2.5 12l5.6-1.8l-3-5.1l5.1 3z' },
  vest: { d: 'M7 3v4.5L4.5 11v9.5h15V11L17 7.5V3h-2.5c0 3-1 4.5-2.5 4.5S9.5 6 9.5 3zM4.5 14.5h15M12 7.5v13' },
  clothes: { d: 'M8.5 3.5L3 7l2.3 4L7 10v10.5h10V10l1.7 1L21 7l-5.5-3.5c-.6 1.7-1.8 2.5-3.5 2.5s-2.9-.8-3.5-2.5z' },
  // things in the street (things/)
  stall: { d: 'M12 7.5c-1.5-1.2-6.8-1.4-6.8 4.7c0 4.6 2.6 8.3 4.8 8.3c.9 0 1.3-.4 2-.4s1.1.4 2 .4c2.2 0 4.8-3.7 4.8-8.3c0-6.1-5.3-5.9-6.8-4.7zM12 7.5c0-2.3 1-3.9 3-4.5' },
  cups: { d: 'M4 19.5L6 8h4.2l1.8 11.5zM12.5 13l1-5h4.2l2.3 11.5h-5.5', f: 'M13.3 17.6a1.7 1.7 0 1 1-3.4 0' },
  dog: { f: 'M8.6 7.2a1.8 2.6 0 1 1-3.6 0a1.8 2.6 0 0 1 3.6 0M13.8 5a1.8 2.6 0 1 1-3.6 0a1.8 2.6 0 0 1 3.6 0M19 7.2a1.8 2.6 0 1 1-3.6 0a1.8 2.6 0 0 1 3.6 0M12 10.5c-3 0-6 4-6 6.8c0 3.7 3.4 3 6 3s6 .7 6-3c0-2.8-3-6.8-6-6.8z' },
  column: { d: 'M7 5.5v15h10v-15M5.5 5.5h13M8.5 5.5c.3-2 1.4-3 3.5-3s3.2 1 3.5 3M5.5 20.5h13M9.8 9h4.4v6H9.8z' },
  feeder: { d: 'M3 13.5c3.5 0 5-1.5 6-4.5c.8-2.4 2.3-3.7 4.3-3.7c1.7 0 2.9 1 3.2 2.5l3 1.2l-3 1.2c0 5-3 8.3-7.5 8.3c-2.6 0-4.8-1.7-6-5zM10 18.5v3M13 18v3.5' },
  brolly: { d: 'M3 12.5c.4-5 4-8.5 9-8.5s8.6 3.5 9 8.5c-1.8-1.5-4.2-1.5-6 0c-1.8-1.5-4.2-1.5-6 0c-1.8-1.5-4.2-1.5-6 0zM12 12v6.7a1.9 1.9 0 0 0 3.8 0M12 4V2.5' },
  music: { d: 'M9 17.5V5l10-2v12', f: 'M9.2 17.7a3 2.5 0 1 1-6 0a3 2.5 0 0 1 6 0M19.2 15.2a3 2.5 0 1 1-6 0a3 2.5 0 0 1 6 0' },
  hydrant: { d: 'M12 2.8c4 5 6.2 8.3 6.2 11.7a6.2 6.2 0 0 1-12.4 0c0-3.4 2.2-6.7 6.2-11.7zM9 14.8a3 3 0 0 0 3 3' },
  balloon: { d: 'M12 2.8c4 0 6.5 2.8 6.5 6.3c0 4-3.3 7.4-6.5 7.4s-6.5-3.4-6.5-7.4c0-3.5 2.5-6.3 6.5-6.3zM10.8 18.3h2.4L12 16.5zM12 18.3c-1.5 1.5 1.5 2 0 3.5' },
  movers: { d: 'M4.5 3.5h15v15.5h-15zM12 3.5V19M6.5 19v2M17.5 19v2M10 10.5v2.5M14 10.5v2.5' },
  toy: { d: 'M3 15.5v-3l2.5-1l2-4h8l2.5 4l3 1v3zM7.5 11.5h9', f: 'M9 16.8a2 2 0 1 1-4 0a2 2 0 0 1 4 0M19 16.8a2 2 0 1 1-4 0a2 2 0 0 1 4 0' },
  cradle: { d: 'M5 2.5v11M19 2.5v11M3 13.5h18v5H3zM12 11V4M9 7l3-3l3 3' },
  scooter: { d: 'M13.5 3.5H17l2 13.5M17.3 6L15 17H7.5', f: 'M7.5 18.5a2.4 2.4 0 1 1-4.8 0a2.4 2.4 0 0 1 4.8 0M21.5 18.5a2.4 2.4 0 1 1-4.8 0a2.4 2.4 0 0 1 4.8 0' },
};
const NS = 'http://www.w3.org/2000/svg';
/** An empty sign; set(svg, name) draws it. */
export function icon(name = '') { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); s.append(document.createElementNS(NS, 'path'), document.createElementNS(NS, 'path')); s.lastChild.setAttribute('class', 'f'); return set(s, name); }
export function set(svg, name) { if (svg.was !== name) { svg.was = name; const q = SIGNS[name]; svg.style.display = q ? '' : 'none'; svg.firstChild.setAttribute('d', q?.d || ''); svg.lastChild.setAttribute('d', q?.f || ''); } return svg; }
/** A touch button: a sign with a short word under it. Both are only written when they change. */
export function pad(el, name, word) { if (!el.icon) { el.textContent = ''; el.icon = icon(); el.word = document.createElement('span'); el.append(el.icon, el.word); } set(el.icon, name); if (el.said !== word) { el.said = word; el.word.textContent = word; el.setAttribute('aria-label', word); } }
