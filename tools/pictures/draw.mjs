/**
 * Draws the pictures of the picture exercises.
 *
 * GOAL (in plain words): one drawing per word in a hand-drawn style: a flat colour, a
 * pencil-hatch texture and a sketchy ink outline. Everything is plain SVG paths (no
 * filters), so the phone app (react-native-svg) and the desktop app (Svg.Skia) can draw
 * them. For every word it writes
 *   content/pictures/<name>.svg        one thing      (en tomat, tomaten; arg)
 *   content/pictures/<name>-many.svg   several things (tomater, tomaterna; arga)
 * Fruit and vegetables are drawn here, the faces of the feelings in faces.mjs.
 * The seeds are fixed, so drawing again gives the same files.
 *
 * USAGE (from the repository root)
 *   cd tools/pictures && npm install && npm run draw
 *
 * A word's pack entry points to its picture with `picture: <name>`. Any file here may be
 * replaced by a drawing made by hand (Inkscape …): 200 x 200 for one thing, 300 x 200 for
 * several, transparent background.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { FACES } from './faces.mjs';
import { closedPath, colors, custom, line, patch, random, shape, single, three } from './sketch.mjs';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../content/pictures');

const LEAF = colors('#6A9A3C', '#47702A', '#2F4A1D');
const STEM = '#6B4E2A';

// ---------------------------------------------------------------- the drawings (200 x 200)

function apple(s) {
  const body = 'M100,66 C120,52 160,58 164,100 C168,140 140,182 112,180 C106,179 104,176 100,176 C96,176 94,179 88,180 C60,182 32,140 36,100 C40,58 80,52 100,66 Z';
  return shape('path', [body], colors('#D8453B', '#AA2F27', '#4F201B'), s) +
    patch('ellipse', [70, 98, 20, 34], '#F29A8E', s + 5) +
    line([[100, 68], [98, 52], [103, 38]], STEM, 4.5, s + 20) +
    shape('path', ['M102,50 C112,34 132,30 144,36 C134,48 116,56 102,50 Z'], LEAF, s + 10);
}

function banana(s) {
  const body = 'M46,58 C44,120 96,176 170,120 L180,110 C177,104 171,105 166,110 C110,148 74,118 62,62 C60,54 48,51 46,58 Z';
  return shape('path', [body], colors('#F3D04B', '#D2AA2A', '#6A5214'), s) +
    line([[58, 74], [74, 126], [120, 146], [164, 120]], '#B8901F', 1.8, s + 20) +
    patch('polygon', [[[46, 52], [56, 50], [58, 60], [47, 62]]], '#4A3612', s + 21) +
    patch('polygon', [[[172, 108], [181, 106], [183, 113], [175, 116]]], '#4A3612', s + 22);
}

function orange(s) {
  const r = random(s);
  let dimples = '';
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 52;
    dimples += patch('circle', [100 + Math.cos(a) * d, 116 + Math.sin(a) * d * 0.95, 3], '#D07219', s + 40 + i);
  }
  return shape('ellipse', [100, 116, 130, 126], colors('#F2932F', '#CC701A', '#6A3A12'), s) + dimples +
    patch('ellipse', [72, 94, 24, 16], '#F9C17D', s + 5) +
    line([[100, 56], [101, 46]], STEM, 4, s + 20) +
    shape('path', ['M102,50 C110,36 128,34 136,40 C128,50 112,54 102,50 Z'], LEAF, s + 10);
}

function pear(s) {
  const body = 'M100,46 C82,46 84,84 72,108 C56,138 64,186 100,186 C136,186 144,138 128,108 C116,84 118,46 100,46 Z';
  return shape('path', [body], colors('#BACB4C', '#90A233', '#4A5420'), s) +
    patch('ellipse', [84, 140, 18, 30], '#DDE68E', s + 5) +
    line([[100, 48], [98, 34], [104, 22]], STEM, 4, s + 20) +
    shape('polygon', [[[104, 30], [126, 20], [140, 26], [120, 36]]], LEAF, s + 10);
}

function lemon(s) {
  const body = 'M20,112 C28,104 34,96 44,86 C64,64 82,58 100,58 C118,58 136,64 156,86 C166,96 172,104 180,112 C172,120 166,128 156,138 C136,160 118,166 100,166 C82,166 64,160 44,138 C34,128 28,120 20,112 Z';
  const r = random(s);
  let pores = '';
  for (let i = 0; i < 18; i++)
    pores += patch('circle', [56 + r() * 90, 84 + r() * 56, 2.5], '#DDBB2E', s + 40 + i);
  return shape('path', [body], colors('#F5D94A', '#D4B52C', '#6A5A16'), s) + pores +
    patch('ellipse', [82, 88, 44, 12], '#FBEA9A', s + 5);
}

function grape(s) {
  return shape('ellipse', [100, 122, 104, 120], colors('#9BC25A', '#78A03A', '#3F521C'), s) +
    patch('ellipse', [80, 98, 20, 34], '#D2E79E', s + 5) +
    line([[100, 64], [102, 48], [94, 34]], STEM, 4.5, s + 20);
}

/** A bunch of grapes reads better than three loose ones. */
function grapes(s) {
  const rows = [[62, [105, 135, 165, 195]], [92, [120, 150, 180]], [122, [135, 165]], [150, [150]]];
  let out = line([[150, 48], [152, 32], [142, 18]], STEM, 5, s + 90) +
    shape('path', ['M154,36 C168,22 192,22 202,30 C190,42 170,44 154,36 Z'], LEAF, s + 91);
  let n = 0;
  for (const [y, xs] of rows)
    for (const x of xs) {
      out += shape('ellipse', [x, y, 36, 40], colors('#9BC25A', '#78A03A', '#3F521C'), s + 10 * n, { gap: 4.5, ink: 2 }) +
        patch('ellipse', [x - 7, y - 8, 7, 11], '#D2E79E', s + 10 * n + 5);
      n++;
    }
  return out;
}

function strawberry(s) {
  const body = 'M100,184 C70,170 40,130 42,100 C44,74 70,64 100,70 C130,64 156,74 158,100 C160,130 130,170 100,184 Z';
  let seeds = '';
  let n = 0;
  for (let y = 92; y <= 166; y += 15) {
    const half = 54 - (y - 92) * 0.6;
    const shift = ((y - 92) / 15) % 2 ? 9 : 0;
    for (let x = 100 - half + 12 + shift; x <= 100 + half - 12; x += 18)
      seeds += patch('ellipse', [x, y, 4.5, 7], '#F4D36A', s + 40 + n++);
  }
  const calyx = [];
  for (let i = 0; i < 12; i++) {
    const r = i % 2 ? 10 : 36, a = Math.PI + (Math.PI * i) / 11;
    calyx.push([100 + r * Math.cos(a), 74 + r * 0.45 * Math.sin(a) * (i % 2 ? 1 : 0.6) + (i % 2 ? 0 : 6)]);
  }
  return shape('path', [body], colors('#E04848', '#B33232', '#5A1E1E'), s) + seeds +
    shape('polygon', [calyx], LEAF, s + 10) +
    line([[100, 70], [101, 56], [106, 46]], LEAF.ink, 4.5, s + 20);
}

function plum(s) {
  return shape('ellipse', [100, 118, 116, 128], colors('#7B4A8C', '#5C326E', '#2D1736'), s) +
    line([[100, 58], [90, 100], [95, 150], [103, 178]], '#3C2048', 2, s + 30) +
    patch('ellipse', [74, 104, 20, 40], '#A98AB8', s + 5) +
    line([[100, 56], [102, 42], [108, 32]], STEM, 4, s + 20);
}

function melon(s) {
  return shape('ellipse', [100, 116, 164, 138], colors('#E3CB7A', '#B89B4C', '#5E4A1E'), s, { gap: 10, style: 'cross-hatch' }) +
    patch('ellipse', [70, 92, 30, 18], '#F1DFA4', s + 5) +
    line([[176, 104], [186, 98], [190, 90]], STEM, 5, s + 20);
}

/** A kiwi cut in half: the inside is what people recognise. */
function kiwi(s) {
  let seeds = '';
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * 2 * i) / 16;
    seeds += patch('ellipse', [100 + Math.cos(a) * 40, 114 + Math.sin(a) * 30, 5, 8], '#2A2418', s + 40 + i);
  }
  let rays = '';
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    rays += line([[100 + Math.cos(a) * 30, 114 + Math.sin(a) * 22], [100 + Math.cos(a) * 58, 114 + Math.sin(a) * 44]], '#B5DD7A', 1.6, s + 60 + i);
  }
  return shape('ellipse', [100, 114, 156, 128], colors('#8C6B3E', '#6E5230', '#3E3018'), s) +
    shape('ellipse', [100, 114, 136, 110], colors('#8CC53F', '#6CA02A', '#56781E'), s + 10, { ink: 1.6 }) + rays +
    patch('ellipse', [100, 114, 50, 30], '#EAF3C6', s + 30) + seeds;
}

function tomato(s) {
  const star = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 9 : 30, a = (Math.PI * 2 * i) / 10 - Math.PI / 2;
    star.push([100 + r * Math.cos(a), 62 + r * 0.55 * Math.sin(a)]);
  }
  return shape('ellipse', [100, 112, 128, 112], colors('#E0573F', '#B63C2B', '#5B2A22'), s) +
    patch('ellipse', [70, 92, 24, 12], '#F3A391', s + 5) +
    shape('polygon', [star], LEAF, s + 10) +
    line([[100, 60], [102, 48], [106, 38]], LEAF.ink, 4.5, s + 20);
}

function cucumber(s) {
  const body = 'M34,110 C34,92 48,88 64,88 L140,88 C160,88 168,96 168,110 C168,124 160,132 140,132 L64,132 C48,132 34,128 34,110 Z';
  const r = random(s);
  let bumps = '';
  for (let i = 0; i < 16; i++)
    bumps += patch('circle', [56 + r() * 100, 96 + r() * 28, 2.6], '#9CCB7E', s + 40 + i);
  const inner = shape('path', [body], colors('#4F8E3B', '#356B27', '#1F3C16'), s) +
    line([[52, 100], [100, 97], [150, 100]], '#78B061', 2.4, s + 30) + bumps +
    patch('ellipse', [168, 110, 10, 14], '#7A6A2A', s + 31);
  return `<g transform="rotate(-24 100 110)">${inner}</g>`;
}

function carrot(s) {
  const body = 'M68,66 Q100,54 132,66 Q120,120 106,176 Q100,192 94,176 Q80,120 68,66 Z';
  let ridges = '';
  [[82, 92, 96], [108, 112, 120], [86, 132, 98], [104, 150, 112]].forEach(([x1, y, x2], i) => {
    ridges += line([[x1, y], [(x1 + x2) / 2, y + 2], [x2, y + 1]], '#6A3914', 1.8, s + 30 + i);
  });
  return line([[100, 62], [86, 36], [76, 14]], LEAF.fill, 6, s + 40) +
    line([[100, 62], [101, 32], [104, 8]], LEAF.hatch, 6, s + 41) +
    line([[100, 62], [116, 36], [130, 18]], LEAF.fill, 6, s + 42) +
    shape('path', [body], colors('#EE8B2F', '#C9671C', '#6A3914'), s) + ridges;
}

function potato(s) {
  const r = random(s);
  const points = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * 2 * i) / 10, k = 0.9 + r() * 0.18;
    points.push([100 + Math.cos(a) * 72 * k, 118 + Math.sin(a) * 50 * k]);
  }
  let eyes = '';
  [[70, 104], [118, 96], [132, 136], [88, 142], [104, 118]].forEach(([x, y], i) => {
    eyes += line([[x - 5, y], [x, y + 2], [x + 5, y]], '#7A5A32', 2, s + 30 + i);
  });
  return shape('path', [closedPath(points)], colors('#D6B07A', '#B28A52', '#5A4224'), s) + eyes +
    patch('ellipse', [78, 98, 26, 12], '#E8CFA0', s + 5);
}

function onion(s) {
  const body = 'M100,52 C108,70 150,82 156,124 C160,158 132,182 100,182 C68,182 40,158 44,124 C50,82 92,70 100,52 Z';
  let roots = '';
  [-14, -7, 0, 7, 14].forEach((dx, i) => {
    roots += line([[100 + dx * 0.6, 182], [100 + dx, 190], [100 + dx * 1.3, 196]], '#8A6A3E', 1.6, s + 50 + i);
  });
  return shape('path', [body], colors('#D9A44E', '#B57E30', '#5A3A14'), s) +
    line([[100, 60], [80, 110], [86, 172]], '#8C5E22', 1.8, s + 30) +
    line([[100, 60], [120, 112], [114, 174]], '#8C5E22', 1.8, s + 31) +
    line([[100, 56], [98, 38], [104, 22]], '#8A6A2A', 4, s + 20) + roots +
    patch('ellipse', [72, 120, 14, 36], '#ECC57C', s + 5);
}

function pepper(s) {
  const body = 'M58,84 C40,96 40,150 60,172 C72,184 88,178 100,170 C112,178 128,184 140,172 C160,150 160,96 142,84 C126,74 112,80 100,82 C88,80 74,74 58,84 Z';
  return shape('path', [body], colors('#D63B2E', '#A92A20', '#4E1A14'), s) +
    line([[100, 88], [97, 130], [100, 168]], '#7E2018', 1.8, s + 30) +
    patch('ellipse', [70, 116, 14, 44], '#EE8B7F', s + 5) +
    shape('ellipse', [100, 82, 40, 14], LEAF, s + 10) +
    line([[100, 80], [100, 64], [110, 50]], '#4F7F2E', 7, s + 20);
}

function mushroom(s) {
  const cap = 'M36,108 C36,62 70,44 100,44 C130,44 164,62 164,108 C164,116 156,118 148,116 L52,116 C44,118 36,116 36,108 Z';
  const stem = 'M80,114 C78,140 74,166 76,180 C90,186 110,186 124,180 C126,166 122,140 120,114 Z';
  let gills = '';
  [62, 80, 100, 120, 138].forEach((x, i) => {
    gills += line([[x, 116], [x + (100 - x) * 0.1, 122]], '#6E5132', 1.6, s + 30 + i);
  });
  return shape('path', [stem], colors('#F0E5CF', '#D5C4A2', '#5A4A32'), s + 50) +
    shape('path', [cap], colors('#B07D4E', '#8A5C31', '#46301B'), s) + gills +
    patch('ellipse', [76, 72, 26, 12], '#CFA27A', s + 5);
}

/** An avocado cut in half, with its stone. */
function avocado(s) {
  const body = 'M100,40 C76,40 70,76 62,98 C50,130 58,184 100,184 C142,184 150,130 138,98 C130,76 124,40 100,40 Z';
  return shape('path', [body], colors('#3E5C2A', '#2C4520', '#1F2E14'), s) +
    `<g transform="translate(100 118) scale(0.86) translate(-100 -118)">` +
    shape('path', [body], colors('#CFE07C', '#B4C85E', '#6F7F2E'), s + 10, { ink: 1.8 }) + '</g>' +
    shape('ellipse', [100, 134, 56, 62], colors('#8A5A32', '#6A4020', '#3E2410'), s + 20) +
    patch('ellipse', [90, 122, 14, 18], '#B0784A', s + 30);
}

function beetroot(s) {
  const leaves = [
    ['M76,26 C58,28 52,50 66,54 C82,58 90,38 76,26 Z', [[100, 76], [88, 54], [76, 30]]],
    ['M110,14 C96,18 94,42 106,46 C122,48 124,24 110,14 Z', [[100, 76], [104, 50], [110, 18]]],
    ['M138,30 C122,30 116,52 130,56 C146,58 152,38 138,30 Z', [[100, 76], [116, 56], [134, 34]]],
  ];
  let top = '';
  leaves.forEach(([leaf, stem], i) => {
    top += line(stem, '#B03060', 4, s + 60 + i) + shape('path', [leaf], LEAF, s + 70 + 10 * i, { gap: 4.5, ink: 2 });
  });
  return top +
    shape('ellipse', [100, 124, 118, 104], colors('#8F2B50', '#6B1C3A', '#3A0F20'), s) +
    line([[100, 174], [97, 186], [104, 194]], '#3A0F20', 2.4, s + 20) +
    patch('ellipse', [74, 106, 18, 30], '#B65A7E', s + 5);
}

function pea(s) {
  return shape('ellipse', [100, 118, 112, 108], colors('#7DB544', '#5C8F2C', '#2E4A16'), s, { gap: 6 }) +
    patch('ellipse', [78, 94, 26, 18], '#B9DD8A', s + 5);
}

/** Peas in an open pod read better than three loose balls. */
function peas(s) {
  const pod = 'M30,122 C70,80 200,70 272,96 C252,134 120,152 30,122 Z';
  let out = line([[30, 122], [20, 112], [14, 98]], '#4F7F2E', 4, s + 90) +
    shape('path', [pod], colors('#6FA63C', '#548A2A', '#2B4415'), s) +
    patch('path', ['M52,116 C90,92 200,86 252,100 C230,122 120,134 52,116 Z'], '#A9D27A', s + 5);
  [[82, 110], [117, 104], [152, 101], [187, 101], [221, 103]].forEach(([x, y], i) => {
    out += shape('ellipse', [x, y, 32, 31], colors('#7DB544', '#5C8F2C', '#2E4A16'), s + 10 * (i + 1), { gap: 4.5, ink: 2 }) +
      patch('ellipse', [x - 6, y - 6, 8, 6], '#B9DD8A', s + 10 * (i + 1) + 5);
  });
  return out;
}

// ---------------------------------------------------------------- files

// name → [one, several]; the name is the lemma in ASCII (å, ä → a, ö → o).
const PICTURES = {
  apple: [apple],
  banan: [banana],
  apelsin: [orange],
  paron: [pear],
  citron: [lemon],
  vindruva: [grape, grapes],
  jordgubbe: [strawberry],
  plommon: [plum],
  melon: [melon],
  kiwi: [kiwi],
  tomat: [tomato],
  gurka: [cucumber],
  morot: [carrot],
  potatis: [potato],
  lok: [onion],
  paprika: [pepper],
  svamp: [mushroom],
  avokado: [avocado],
  rodbeta: [beetroot],
  arta: [pea, peas],
  ...FACES,
};

fs.mkdirSync(OUT, { recursive: true });
let bytes = 0;
for (const [name, [one, many, options]] of Object.entries(PICTURES)) {
  const files = [[`${name}.svg`, single(one, options)], [`${name}-many.svg`, many ? custom(many, options) : three(one)]];
  for (const [file, svg] of files) {
    fs.writeFileSync(path.join(OUT, file), svg);
    bytes += svg.length;
  }
}
console.log(`${Object.keys(PICTURES).length * 2} pictures in ${path.relative(process.cwd(), OUT)}, ${(bytes / 1e6).toFixed(2)} MB`);
