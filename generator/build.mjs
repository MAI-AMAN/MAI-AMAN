// Draws the profile art as SVG: rough strokes, with the lettering turned into outlines so GitHub needs no font.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import p from './profile.mjs';
const require = createRequire(import.meta.url);
const rough = require('roughjs/bundled/rough.cjs.js');
const opentype = require('opentype.js');
const here = new URL('.', import.meta.url).pathname;
const font = opentype.loadSync(here + 'Excalifont.ttf');
const gen = rough.generator();
const out = here + '../assets/';
mkdirSync(out, { recursive: true });

const themes = {
  dark: { ink: '#e6edf3', muted: '#9198a1', yellow: '#ffd43b', violet: '#b197fc', red: '#ff6b6b', green: '#69db7c', blue: '#74c0fc' },
  light: { ink: '#1e1e1e', muted: '#656d76', yellow: '#fab005', violet: '#7048e8', red: '#e03131', green: '#2f9e44', blue: '#1971c2' },
};
const NOTE = { paper: '#ffd43b', ink: '#1e1e1e', red: '#c92a2a' };
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const width = (s, size) => font.getAdvanceWidth(s, size);
let seed = 1;

// Motion. Every animation starts from hidden and ends on the plain drawing, so a viewer that
// ignores CSS, or asks for less motion, simply sees the finished picture.
const css = `<style>
@media (prefers-reduced-motion:no-preference){
.s{animation-name:s;animation-duration:.55s;animation-timing-function:ease-out}
.w{animation-name:w;animation-duration:.7s;animation-timing-function:ease-in-out}
.f{animation-name:f;animation-duration:.35s}
.p{animation-name:p;animation-duration:.5s;animation-timing-function:cubic-bezier(.3,1.5,.5,1);transform-box:fill-box;transform-origin:center}
.tw{animation:tw 3.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.sway{animation:sway 6s ease-in-out infinite;transform-origin:735px 54px}
.bob{animation:bob 2.8s ease-in-out infinite}
.nudge{animation:nudge 2.4s ease-in-out infinite}
.blink{animation:blink 5.1s linear infinite;transform-box:fill-box;transform-origin:center}
.eat{animation:eat 6s linear infinite}
.jaw{animation:jaw 6s linear infinite;transform-box:fill-box;transform-origin:center}
/* Last, because the animation shorthands above reset the delay. */
.s,.w,.f,.p,.tw,.sway,.bob,.nudge,.blink,.eat,.jaw{animation-delay:calc(var(--d,0s) - var(--t,0s));animation-fill-mode:backwards}
}
@keyframes s{from{stroke-dasharray:1 1;stroke-dashoffset:1;opacity:0}5%{opacity:1}to{stroke-dasharray:1 1;stroke-dashoffset:0}}
@keyframes w{from{clip-path:inset(-10% 100% -10% -2%)}to{clip-path:inset(-10% -2% -10% -2%)}}
@keyframes f{from{opacity:0}}
@keyframes p{from{opacity:0;transform:scale(.8)}}
@keyframes tw{50%{transform:scale(.6) rotate(20deg);opacity:.45}}
@keyframes sway{50%{transform:rotate(1.6deg)}}
@keyframes bob{50%{transform:translateY(-2.5px)}}
@keyframes nudge{50%{transform:translate(4px,2px)}}
@keyframes blink{0%,94%,99%,to{transform:scaleY(1)}96.5%{transform:scaleY(.12)}}
@keyframes eat{0%,45%{transform:translateX(0)}52%{transform:translateX(-14px)}56%{transform:translateX(-12px)}70%,88%{transform:translateX(-66px);opacity:1}89%{transform:translateX(-66px);opacity:0}90%{transform:translateX(12px);opacity:0}to{transform:translateX(0);opacity:1}}
@keyframes jaw{0%,42%,78%,to{transform:scaleY(1)}48%,64%{transform:scaleY(1.35)}71%{transform:scaleY(.8)}}
</style>`;
const at = d => `--d:${+d.toFixed(2)}s`;
const g = (cls, d, body) => `<g class="${cls}" style="${at(d)}">${body}</g>`;

function text(s, x, y, size, color, { bold = false, anchor = 'start', max } = {}) {
  if (max && width(s, size) > max) size *= max / width(s, size);
  if (anchor === 'middle') x -= width(s, size) / 2;
  const d = font.getPath(s, x, y, size).toPathData(1);
  return `<path d="${d}" fill="${color}"${bold ? ` stroke="${color}" stroke-width="${size / 28}" stroke-linejoin="round"` : ''}/>`;
}
// Strokes are split into single lines, so each one can be drawn like a pen would.
function draw(shape, { opacity, d = 0, step = .05 } = {}) {
  const body = gen.toPaths(shape).map(q => {
    const line = `stroke-linecap="round" stroke-linejoin="round"`;
    const path = q.d.replace(/-?\d+\.\d+/g, n => +(+n).toFixed(1));
    if (q.fill && q.fill !== 'none') return `<path d="${path}" fill="${q.fill}" class="f" style="${at(d)}"/>`;
    const lines = path.match(/M[^M]+/g), stroke = `stroke="${q.stroke}" stroke-width="${q.strokeWidth}" fill="none" ${line}`;
    if (lines.length > 16) return g('w', d + .15, `<path d="${path}" ${stroke}/>`);
    return lines.map((l, i) => `<path d="${l.trim()}" ${stroke} pathLength="1" class="s" style="${at(d + i * step)}"/>`).join('');
  }).join('');
  return opacity ? `<g opacity="${opacity}">${body}</g>` : body;
}
const o = (stroke, strokeWidth = 2, more = {}) => ({ stroke, strokeWidth, roughness: 1, seed: seed++, ...more });
const star = (x, y, r, c, d = 0) => { const k = r * .22; return g('tw', d, `<path d="M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z" fill="none" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/>`); };
const svg = (h, alt, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 ${h}" width="880" height="${h}" role="img" aria-label="${esc(alt)}"><title>${esc(alt)}</title>${css}${body}</svg>\n`;

function icon(name, x, y) {
  let s = readFileSync(`${here}node_modules/devicon/icons/${name}/${name}-original.svg`, 'utf8');
  const box = s.match(/viewBox="([^"]+)"/)[1];
  s = s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  // Logos share one document here, so their gradient ids must not collide.
  s = s.replace(/\bid="([^"]+)"/g, `id="${name}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${name}-$1)`).replace(/href="#([^"]+)"/g, `href="#${name}-$1"`);
  return `<rect x="${x}" y="${y}" width="28" height="28" rx="6" fill="#fff"/><svg x="${x + 3}" y="${y + 3}" width="22" height="22" viewBox="${box}">${s}</svg>`;
}

// Linkling, from the shapes his Mac app draws, with a pen outline. He slurps in a link every few seconds.
function linkling(x, y, k) {
  const ink = '#11171b', mint = '#69e8b8', dark = '#269178';
  const body = 'M-22 5C-30 -7 -24 -17 -15 -20C-7 -27 3 -25 13 -21C25 -18 24 -14 25 -5C28 2 27 11 22 15C17 23 10 24 0 23C-14 23 -22 15 -22 5Z';
  const pen = (d, w = 1.3) => draw(gen.path(d, o(NOTE.ink, w, { roughness: .5 })), { d: 1.1 });
  const eye = ex => `<ellipse cx="${ex}" cy="-5" rx="4.6" ry="5" fill="${ink}"/><circle cx="${ex + 1.6}" cy="-6.8" r="1.4" fill="#fff"/>`;
  return `<g transform="translate(${x} ${y}) scale(${k})"><g class="bob">`
    + g('f', 1, `<rect x="-17" y="17" width="13" height="9" rx="4" fill="${dark}"/><rect x="3" y="17" width="14" height="9" rx="4" fill="${dark}"/><path d="${body}" fill="${mint}"/>`
      + `<path d="M-10 -21C-12 -27 -8 -29 -14 -32" stroke="${dark}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-13.5" cy="-31.5" r="4" fill="#ffa94d" stroke="${ink}" stroke-width=".9"/>`
      + `<path d="M-18 -12C-13 -18 -6 -21 -1 -20" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="-14.5" cy="2.8" rx="3.5" ry="1.8" fill="#faab78"/>`)
    + pen(body)
    + g('f', 1.2, g('blink', 1.5, eye(-9) + eye(4))
      + g('jaw', 1.5, `<rect x="9" y="-2" width="19" height="12" rx="5" fill="${ink}" stroke="${dark}" stroke-width="1.2"/><path d="M12.5 -1.8L15 3.5L17.5 -1.8ZM21 -1.8L23.5 4L26 -1.8Z" fill="#fffce8"/>`)
      // The strip disappears at the back of his mouth.
      + `<clipPath id="mouth"><rect x="17" y="-10" width="90" height="28"/></clipPath><g clip-path="url(#mouth)">` + g('eat', 1.5, `<rect x="21" y="0" width="44" height="9" rx="2" fill="#fff" stroke="${ink}" stroke-width="1"/>` + text('x.com/…', 27, 7, 7.5, ink)) + '</g>')
    + '</g></g>';
}
function hero(t) {
  const h = p.hero, nameEnd = 40 + width(h.name, 66), cx = 48 + width(h.before + ' ', 28), cw = width(h.circled, 28);
  let b = g('w', 0, text("hey, I'm", 40, 57, 24, t.muted));
  b += draw(gen.line(42, 131, nameEnd, 129, o(t.yellow, 13)), { opacity: .55, d: 1, step: .1 });
  b += g('w', .3, text(h.name, 40, 125, 66, t.ink, { bold: true }));
  b += g('w', 1.1, text(h.before, 40, 187, 28, t.ink) + text(h.circled, cx, 187, 28, t.ink, { bold: true }));
  b += draw(gen.ellipse(cx + cw / 2, 178, cw + 26, 47, o(t.violet)), { d: 1.8, step: .2 });
  b += g('w', 1.4, text(h.line2, 40, 228, 28, t.ink)) + g('w', 1.7, text(h.small, 40, 265, 18, t.muted));
  let n = draw(gen.polygon([[630, 56], [841, 56], [843, 233], [628, 233]], o('none', 0, { fill: NOTE.paper, fillStyle: 'solid' })), { d: .4 });
  n += draw(gen.rectangle(629, 56, 212, 177, o(NOTE.ink)), { d: .5 });
  n += draw(gen.rectangle(699, 44, 73, 21, o(t.muted, 1.4, { fill: t.muted, fillStyle: 'solid' })), { opacity: .7, d: .7 });
  n += linkling(706, 119, 1.45);
  n += g('w', 1.2, text(h.note.title, 735, 188, 30, NOTE.ink, { bold: true, anchor: 'middle', max: 180 })) + g('w', 1.5, text(h.note.detail, 735, 217, 21, NOTE.red, { bold: true, anchor: 'middle', max: 180 }));
  b += `<g transform="rotate(4 735 150)">${g('sway', 2.5, n)}</g>`;
  b += g('w', 1.8, text('now building', 470, 45, 22, t.red));
  b += g('nudge', 3, draw(gen.curve([[604, 37], [639, 31], [667, 45]], o(t.red, 2.2)), { d: 2.2 }) + draw(gen.line(667, 45, 654, 45, o(t.red, 2.2)), { d: 2.6 }) + draw(gen.line(667, 45, 660, 34, o(t.red, 2.2)), { d: 2.6 }));
  b += star(560, 118, 11, t.yellow) + star(590, 232, 8, t.violet, .9) + star(856, 36, 9, t.green, 1.8) + star(500, 196, 6, t.blue, 2.7);
  return svg(280, h.alt, b);
}
function stats(t) {
  return svg(132, p.stats.alt, p.stats.items.map(([big, small], i) => {
    const x = 14 + i * 290, c = [t.violet, t.red, t.green][i];
    return draw(gen.rectangle(x, 14, 272, 105, o(c, 2, { fill: c, fillStyle: 'hachure', fillWeight: .5, hachureGap: 9, hachureAngle: -30 })), { d: i * .25 })
      + g('w', .4 + i * .25, text(big, x + 22, 68, 40, t.ink, { bold: true, max: 230 })) + g('w', .7 + i * .25, text(small, x + 22, 99, 18, t.ink, { max: 232 }));
  }).join(''));
}
function tech(t) {
  let b = '';
  p.tech.forEach(([label, color, items], r) => {
    const y = 13 + r * 54; let x = 168;
    b += g('w', r * .12, text(label, 16, y + 26, 20, t.muted, { max: 142 }));
    for (const [i, [name, logo]] of items.entries()) {
      const d = .2 + r * .12 + i * .1;
      const w = width(name, 19) + (logo ? 57 : 28);
      if (x + w > 872) throw new Error(`Row "${label}" is too wide at "${name}"`);
      b += draw(gen.rectangle(x, y, w, 39, o(logo ? t.ink : t[color], 1.5)), { d, step: .03 });
      if (logo) b += g('p', d + .2, icon(logo, x + 9, y + 6));
      b += g('w', d + .25, text(name, x + (logo ? 46 : 14), y + 26, 19, t.ink));
      x += w + 10;
    }
  });
  return svg(336, 'Tech stack. ' + p.tech.map(([l, , i]) => `${l}: ${i.map(a => a[0]).join(', ')}.`).join(' '), b);
}
function divider(t) {
  const pts = Array.from({ length: 21 }, (_, i) => [250 + i * 19, i % 2 ? 17 : 7]);
  return svg(24, '', draw(gen.curve(pts, o(t.muted, 1.6, { disableMultiStroke: true, roughness: .5 })), { d: .2 }) + star(232, 12, 6, t.yellow) + star(648, 12, 6, t.yellow, 1.8));
}
for (const [theme, t] of Object.entries(themes)) for (const [name, f] of Object.entries({ hero, stats, tech, divider })) {
  seed = 1; // same strokes in both themes
  writeFileSync(`${out}${name}-${theme}.svg`, f(t));
}
