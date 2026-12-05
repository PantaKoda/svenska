// The faces of the feelings (pictures.yaml: känslor). One face for the base form (arg),
// three people for the plural (arga). Each feeling is a recipe of brows, eyes, mouth,
// cheeks, a face tint and a few symbols (a tear, a question mark, zzz …), drawn on a set
// of different people, so the pictures show many kinds of faces.
import { closedPath, colors, line, outline, patch, poly, shape } from './sketch.mjs';

const INK = '#3B2A22';
const BLUE = colors('#8CC3E8', '#6AA6D0', '#3C6E94');
const GOLD = colors('#F2C94C', '#D9A92E', '#7A5A14');

/** A darker shade of a colour, for the hatch texture. */
function shade(hex, factor = 0.82) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * factor));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

const PEOPLE = [
  { skin: '#F2CBA6', hair: 'short', hairColor: '#4A3121', shirt: '#5E8FB8' },
  { skin: '#C98E62', hair: 'long', hairColor: '#2B1E16', shirt: '#C8664B' },
  { skin: '#8C5A3C', hair: 'curly', hairColor: '#1E1612', shirt: '#6FA36A' },
  { skin: '#F5D9BE', hair: 'bun', hairColor: '#C99A3C', shirt: '#9A7CC0' },
  { skin: '#A86F4A', hair: 'spiky', hairColor: '#3A2618', shirt: '#E0A43E' },
  { skin: '#E9B98F', hair: 'long', hairColor: '#A34E26', shirt: '#4E9A9A' },
];

// ---------------------------------------------------------------- the person

function hairBack(p, s) {
  if (p.hair !== 'long') return '';
  const back = 'M36,112 C30,56 64,32 100,32 C138,32 172,56 166,112 C168,140 172,168 166,186 L34,186 C28,168 32,140 36,112 Z';
  return shape('path', [back], colors(p.hairColor, shade(p.hairColor), INK), s + 300, { gap: 9 });
}

function hairFront(p, s) {
  const c = colors(p.hairColor, shade(p.hairColor, 0.7), INK);
  switch (p.hair) {
    case 'short':
      return shape('path', ['M38,108 C34,60 64,38 100,38 C138,38 168,62 162,108 C156,90 146,80 132,76 C118,72 112,62 100,66 C84,70 72,64 58,76 C48,84 42,94 38,108 Z'], c, s + 310, { gap: 8 });
    case 'long':
      return shape('path', ['M40,104 C38,60 66,40 100,40 C136,40 164,60 160,104 C150,78 126,64 100,66 C76,66 52,78 40,104 Z'], c, s + 310, { gap: 8 });
    case 'bun':
      return shape('ellipse', [100, 30, 38, 34], c, s + 320, { gap: 8 }) +
        shape('path', ['M40,104 C38,60 66,42 100,42 C136,42 164,60 160,104 C150,80 126,70 100,70 C76,70 52,80 40,104 Z'], c, s + 310, { gap: 8 });
    case 'curly': {
      let out = shape('path', ['M40,104 C36,58 66,38 100,38 C136,38 166,58 160,104 C150,82 126,72 100,72 C76,72 50,82 40,104 Z'], c, s + 310, { gap: 8 });
      for (let a = 195, i = 0; a <= 345; a += 25, i++) {
        const r = (a * Math.PI) / 180;
        out += shape('ellipse', [100 + 60 * Math.cos(r), 100 + 58 * Math.sin(r), 30, 28], c, s + 330 + 10 * i, { gap: 5, ink: 2 });
      }
      return out;
    }
    case 'spiky':
      return shape('path', ['M38,106 L40,70 L52,80 L56,48 L70,66 L80,36 L92,60 L104,32 L114,58 L128,38 L134,64 L150,48 L150,78 L162,74 L162,106 C150,86 126,74 100,74 C74,74 50,86 38,106 Z'], c, s + 310, { gap: 8 });
  }
  return '';
}

function head(p, f, s) {
  const skin = f.tint ?? p.skin;
  const skinColors = colors(skin, shade(skin, 0.88), INK);
  return (
    shape('ellipse', [40, 114, 16, 26], skinColors, s + 20, { gap: 11 }) +
    shape('ellipse', [160, 114, 16, 26], skinColors, s + 25, { gap: 11 }) +
    shape('ellipse', [100, 110, 120, 132], skinColors, s, { gap: 11 })
  );
}

const shoulders = (p, s) =>
  shape('path', ['M44,200 C48,178 72,168 100,168 C128,168 152,178 156,200 Z'], colors(p.shirt, shade(p.shirt), INK), s + 200, { gap: 9 }) +
  patch('path', ['M88,162 L112,162 L110,174 L90,174 Z'], p.skin, s + 210);

// ---------------------------------------------------------------- features

const dot = (x, y, s, w = 11, h = 14) => patch('ellipse', [x, y, w, h], INK, s);

/** An eye with a white and a pupil; dx, dy move the pupil (looking sideways, down …). */
const openEye = (x, y, dx, dy, s, pupil = 10) =>
  shape('ellipse', [x, y, 24, 26], colors('#FFFFFF', '#F2F2F2', INK), s, { gap: 9, ink: 2.2 }) +
  dot(x + dx, y + dy, s + 5, pupil, pupil + 2);

function heart(x, y, r, color, s) {
  const d = `M${x},${y + r * 0.9} C${x - r * 1.5},${y - r * 0.2} ${x - r * 0.6},${y - r * 1.3} ${x},${y - r * 0.35} ` +
    `C${x + r * 0.6},${y - r * 1.3} ${x + r * 1.5},${y - r * 0.2} ${x},${y + r * 0.9} Z`;
  return shape('path', [d], colors(color, shade(color), '#7A1E22'), s, { gap: 4, ink: 1.8 });
}

function spiral(x, y, s) {
  const pts = [];
  for (let t = 0; t < Math.PI * 3.2; t += 0.35) pts.push([x + (1.5 + t * 2.4) * Math.cos(t), y + (1.5 + t * 2.4) * Math.sin(t)]);
  return line(pts, INK, 3, s);
}

function eyes(kind, s) {
  const both = (fn) => fn(78, s) + fn(122, s + 50);
  switch (kind) {
    case 'dot':
      return both((x, k) => dot(x, 108, k));
    case 'wide':
      return both((x, k) => openEye(x, 106, 0, 0, k, 7));
    case 'side':
      return both((x, k) => openEye(x, 106, 6, 1, k));
    case 'down':
      return both((x, k) => openEye(x, 108, 1, 6, k));
    case 'up':
      return both((x, k) => openEye(x, 104, 4, -6, k));
    case 'happy':
      return both((x, k) => line([[x - 12, 112], [x, 100], [x + 12, 112]], INK, 4.5, k));
    case 'closed':
      return both((x, k) => line([[x - 12, 106], [x, 113], [x + 12, 106]], INK, 4, k));
    case 'sleepy':
      return both((x, k) => line([[x - 12, 110], [x, 113], [x + 12, 109]], INK, 4, k));
    case 'half':
      return both((x, k) => dot(x, 112, k, 11, 9) + line([[x - 14, 106], [x + 14, 106]], INK, 4, k + 7));
    case 'squint':
      return both((x, k) => dot(x + 5, 111, k, 10, 8) + line([[x - 14, 106], [x + 14, 105]], INK, 4, k + 7));
    case 'narrow':
      return line([[64, 102], [90, 112]], INK, 6, s) + line([[136, 102], [110, 112]], INK, 6, s + 1);
    case 'hearts':
      return both((x, k) => heart(x, 108, 11, '#E0484E', k));
    case 'spiral':
      return both((x, k) => spiral(x, 108, k));
  }
  return '';
}

function brows(kind, s) {
  const pair = (l, r) => line(l, INK, 5, s) + line(r, INK, 5, s + 1);
  switch (kind) {
    case 'relaxed':
      return pair([[66, 90], [78, 85], [90, 89]], [[110, 89], [122, 85], [134, 90]]);
    case 'angry':
      return pair([[62, 84], [91, 96]], [[138, 84], [109, 96]]);
    case 'sad':
      return pair([[62, 94], [90, 83]], [[138, 94], [110, 83]]);
    case 'raised':
      return pair([[64, 82], [78, 73], [92, 80]], [[108, 80], [122, 73], [136, 82]]);
    case 'oneUp':
      return pair([[64, 80], [78, 70], [92, 78]], [[108, 92], [136, 90]]);
    case 'flat':
      return pair([[66, 90], [90, 90]], [[110, 90], [134, 90]]);
    case 'knit':
      return pair([[62, 86], [91, 94]], [[138, 86], [109, 94]]) + line([[98, 86], [97, 96]], INK, 2.5, s + 2) + line([[103, 86], [104, 96]], INK, 2.5, s + 3);
  }
  return '';
}

const MOUTH_DARK = colors('#7E2B26', '#5E1E1A', INK);
const TEETH = colors('#FFFFFF', '#F0F0F0', INK);

function mouth(kind, s) {
  switch (kind) {
    case 'smile':
      return line([[78, 136], [100, 151], [122, 136]], INK, 4.5, s);
    case 'softSmile':
      return line([[86, 141], [100, 148], [114, 141]], INK, 4, s);
    case 'bigSmile':
      return shape('path', ['M74,132 C80,168 120,168 126,132 C112,138 88,138 74,132 Z'], MOUTH_DARK, s, { gap: 6 }) +
        patch('path', ['M80,136 C92,140 108,140 120,136 L118,144 C106,147 94,147 82,144 Z'], '#FFFFFF', s + 5) +
        patch('ellipse', [100, 156, 26, 10], '#E07B78', s + 6);
    case 'frown':
      return line([[80, 153], [100, 140], [120, 153]], INK, 4.5, s);
    case 'smallFrown':
      return line([[88, 151], [100, 145], [112, 151]], INK, 4, s);
    case 'flat':
      return line([[84, 146], [116, 146]], INK, 4.5, s);
    case 'side':
      return line([[92, 147], [119, 142]], INK, 4.5, s);
    case 'smirk':
      return line([[82, 145], [104, 148], [122, 136]], INK, 4.5, s);
    case 'o':
      return shape('ellipse', [100, 148, 16, 20], MOUTH_DARK, s, { gap: 6 });
    case 'bigO':
      return shape('ellipse', [100, 150, 28, 34], MOUTH_DARK, s, { gap: 6 });
    case 'wavy':
      return line([[80, 146], [87, 140], [94, 147], [101, 140], [108, 147], [115, 140], [121, 145]], INK, 3.5, s);
    case 'pout':
      return line([[88, 151], [100, 143], [112, 151]], INK, 5, s) + line([[92, 154], [100, 157], [108, 154]], INK, 3, s + 1);
    case 'teeth':
      return shape('path', ['M76,138 C88,134 112,134 124,138 L122,155 C110,159 90,159 78,155 Z'], TEETH, s, { gap: 9, ink: 2.6 }) +
        line([[78, 146], [122, 146]], INK, 2, s + 3) +
        [88, 100, 112].map((x, i) => line([[x, 137], [x, 157]], INK, 1.8, s + 4 + i)).join('');
    case 'grimace':
      return shape('path', ['M72,136 C90,141 110,141 128,136 C124,155 76,155 72,136 Z'], TEETH, s, { gap: 9, ink: 2.6 }) +
        line([[76, 142], [124, 142]], INK, 1.8, s + 3) +
        [86, 100, 114].map((x, i) => line([[x, 138], [x, 150]], INK, 1.6, s + 4 + i)).join('');
    case 'evil':
      return shape('path', ['M70,132 C84,156 116,156 130,132 C112,140 88,140 70,132 Z'], TEETH, s, { gap: 9, ink: 2.8 }) +
        poly([[76, 136], [82, 143], [88, 138], [94, 145], [100, 139], [106, 145], [112, 138], [118, 143], [124, 136]], INK, 1.8, s + 3);
  }
  return '';
}

function cheeks(kind, s) {
  if (!kind) return '';
  const color = kind === 'strong' ? '#EE7F7A' : '#F3A6A0';
  const w = kind === 'strong' ? 30 : 22;
  let out = patch('ellipse', [62, 130, w, 13], color, s) + patch('ellipse', [138, 130, w, 13], color, s + 1);
  if (kind === 'strong')
    for (const x of [54, 62, 70, 130, 138, 146]) out += line([[x + 3, 125], [x - 3, 135]], '#C8524E', 1.6, s + x);
  return out;
}

// ---------------------------------------------------------------- symbols around the face

const drop = (x, y, s, size = 1) =>
  shape('path', [`M${x},${y - 12 * size} C${x - 7 * size},${y - 2 * size} ${x - 8 * size},${y + 6 * size} ${x},${y + 8 * size} C${x + 8 * size},${y + 6 * size} ${x + 7 * size},${y - 2 * size} ${x},${y - 12 * size} Z`], BLUE, s, { gap: 4, ink: 1.8 });

function star(x, y, r, s, points = 5) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / points, k = i % 2 ? r * 0.45 : r;
    pts.push([x + k * Math.cos(a), y + k * Math.sin(a)]);
  }
  return shape('polygon', [pts], GOLD, s, { gap: 4, ink: 1.8 });
}

const zed = (x, y, size, s) => poly([[x, y], [x + size, y], [x, y + size], [x + size, y + size]], '#3E6FA3', size > 10 ? 4 : 3, s);

function question(x, y, s, size = 1) {
  const k = (dx, dy) => [x + dx * size, y + dy * size];
  return line([k(-8, -8), k(-6, -18), k(2, -22), k(10, -18), k(10, -8), k(1, -2), k(0, 8)], '#3E6FA3', 5 * size, s) +
    patch('ellipse', [...k(0, 20), 8 * size, 8 * size], '#3E6FA3', s + 1);
}

const SYMBOLS = {
  tear: (s) => drop(70, 132, s) + line([[70, 118], [69, 124]], '#6AA6D0', 2, s + 3),
  sweat: (s) => drop(152, 72, s),
  sweat2: (s) => drop(152, 72, s) + drop(46, 84, s + 10, 0.8),
  anger: (s) => {
    let out = '';
    for (let k = 0; k < 4; k++) {
      const a = (Math.PI / 2) * k + Math.PI / 4;
      const at = (r, da = 0) => [158 + r * Math.cos(a + da), 50 + r * Math.sin(a + da)];
      out += line([at(5), at(10, 0.45), at(15)], '#D2402E', 4.5, s + k);
    }
    return out;
  },
  steam: (s) =>
    [[30, 64], [170, 64]].map(([x, y], i) =>
      shape('ellipse', [x, y, 22, 16], colors('#E6E6E6', '#C8C8C8', '#7A7A7A'), s + 10 * i, { gap: 5, ink: 1.6 }) +
      shape('ellipse', [x + (i ? 6 : -6), y - 12, 14, 11], colors('#E6E6E6', '#C8C8C8', '#7A7A7A'), s + 10 * i + 5, { gap: 5, ink: 1.6 })).join(''),
  question: (s) => question(164, 46, s),
  questions: (s) => question(166, 44, s) + question(34, 56, s + 10, 0.7),
  exclaim: (s) => line([[166, 22], [164, 50]], '#3E6FA3', 7, s) + patch('ellipse', [164, 64, 10, 10], '#3E6FA3', s + 1),
  zzz: (s) => zed(144, 48, 14, s) + zed(164, 28, 10, s + 1) + zed(180, 14, 7, s + 2),
  hearts: (s) => heart(162, 44, 10, '#E0484E', s) + heart(178, 70, 7, '#E0484E', s + 10) + heart(36, 56, 7, '#E0484E', s + 20),
  sparkles: (s) => star(164, 40, 13, s, 4) + star(36, 52, 9, s + 10, 4),
  check: (s) => line([[150, 46], [160, 58], [180, 30]], '#3C8A4E', 7, s),
  star: (s) => star(166, 40, 15, s),
  bulb: (s) =>
    shape('ellipse', [166, 36, 30, 32], colors('#F7D84A', '#E2B92E', '#7A5A14'), s, { gap: 4, ink: 2 }) +
    shape('path', ['M158,52 L174,52 L172,62 L160,62 Z'], colors('#B9B9B9', '#999999', '#555555'), s + 5, { gap: 3, ink: 1.6 }) +
    [[-1.2, 0], [-0.6, -0.9], [0.6, -0.9], [1.2, 0]].map(([dx, dy], i) =>
      line([[166 + dx * 22, 36 + dy * 22], [166 + dx * 30, 36 + dy * 30]], '#E2B92E', 3, s + 10 + i)).join(''),
  glasses: (s) =>
    outline('ellipse', [78, 108, 34, 32], INK, 3.5, s) + outline('ellipse', [122, 108, 34, 32], INK, 3.5, s + 1) +
    line([[95, 104], [100, 101], [105, 104]], INK, 3, s + 2) +
    line([[61, 106], [44, 102]], INK, 3, s + 3) + line([[139, 106], [156, 102]], INK, 3, s + 4),
  // A big medal on the chest, and a second one held up beside the face.
  medal: (s) =>
    line([[84, 166], [96, 180]], '#3E6FA3', 6, s) + line([[116, 166], [104, 180]], '#C8402E', 6, s + 1) +
    shape('ellipse', [100, 186, 30, 30], GOLD, s + 2, { gap: 4, ink: 2 }) + star(100, 186, 9, s + 3) +
    line([[160, 20], [166, 34]], '#3E6FA3', 5, s + 10) + line([[178, 20], [172, 34]], '#C8402E', 5, s + 11) +
    shape('ellipse', [169, 46, 28, 28], GOLD, s + 12, { gap: 4, ink: 2 }) + star(169, 46, 8, s + 13),
  halo: (s) => outline('ellipse', [100, 26, 84, 18], '#E8B83A', 5, s),
  horns: (s) =>
    shape('polygon', [[[62, 62], [52, 26], [82, 50]]], colors('#C8402E', '#9E2E22', '#5A1A12'), s, { gap: 4 }) +
    shape('polygon', [[[138, 62], [148, 26], [118, 50]]], colors('#C8402E', '#9E2E22', '#5A1A12'), s + 10, { gap: 4 }),
  thermometer: (s) =>
    line([[108, 147], [150, 124]], '#9A9A9A', 9, s) + line([[108, 147], [150, 124]], '#F4F4F4', 5, s + 1) +
    line([[112, 145], [128, 136]], '#D2402E', 3, s + 2),
  cloud: (s) => {
    const c = colors('#8D96A3', '#6B7480', '#3E4550');
    return shape('path', [closedPath([[60, 30], [76, 14], [100, 10], [124, 14], [140, 30], [124, 40], [100, 42], [76, 40]])], c, s, { gap: 5 }) +
      poly([[78, 26], [86, 20], [92, 30], [100, 20], [108, 30], [116, 20], [122, 28]], '#E8E8E8', 2.4, s + 5) +
      line([[86, 46], [82, 56]], '#6AA6D0', 2.5, s + 6) + line([[110, 46], [108, 58]], '#6AA6D0', 2.5, s + 7);
  },
  dots: (s) => [150, 164, 178].map((x, i) => patch('ellipse', [x, 52, 8, 8], INK, s + i)).join(''),
  lightning: (s) =>
    shape('polygon', [[[166, 18], [150, 46], [162, 46], [152, 72], [178, 38], [165, 38], [176, 18]]], GOLD, s, { gap: 4, ink: 1.8 }),
  clock: (s) =>
    shape('ellipse', [166, 40, 32, 32], colors('#FFFFFF', '#EEEEEE', INK), s, { gap: 8, ink: 2.2 }) +
    line([[166, 40], [166, 30]], INK, 2.5, s + 1) + line([[166, 40], [174, 44]], INK, 2.5, s + 2) +
    [28, 36, 44].map((y, i) => line([[140, y], [146, y]], INK, 2, s + 3 + i)).join(''),
  shake: (s) =>
    [[30, 1], [22, 1], [170, -1], [178, -1]].map(([x, d], i) => line([[x, 96], [x - 4 * d, 108], [x, 120]], INK, 2.5, s + i)).join(''),
  zen: (s) =>
    [[26, 92], [174, 92]].map(([x, y], i) => line([[x - 10, y], [x - 5, y - 4], [x, y], [x + 5, y - 4], [x + 10, y]], '#6AA6D0', 3, s + i)).join(''),
  sigh: (s) =>
    shape('ellipse', [128, 160, 14, 10], colors('#EEF2F5', '#D5DCE2', '#8A96A0'), s, { gap: 5, ink: 1.4 }) +
    shape('ellipse', [142, 170, 10, 7], colors('#EEF2F5', '#D5DCE2', '#8A96A0'), s + 5, { gap: 5, ink: 1.2 }),
  drool: (s) => drop(110, 166, s, 0.6),
  fork: (s) =>
    line([[170, 112], [170, 176]], '#9A9A9A', 4, s) + shape('path', ['M170,112 C180,118 180,138 170,142 Z'], colors('#D8D8D8', '#BBBBBB', '#666666'), s + 1, { gap: 3, ink: 1.4 }) +
    line([[186, 136], [186, 176]], '#9A9A9A', 4, s + 2) +
    [180, 186, 192].map((x, i) => line([[x, 114], [x, 132]], '#9A9A9A', 2.5, s + 3 + i)).join('') + line([[180, 132], [192, 132]], '#9A9A9A', 3, s + 7),
  hand: (s) => '',   // drawn with the person, see face()
};

// ---------------------------------------------------------------- the feelings

/**
 * name → the recipe. brows, eyes, mouth: see the functions above. tint: the colour of
 * the face. tilt: degrees. symbols: drawn around the face.
 */
const FEELINGS = {
  glad: { brows: 'relaxed', eyes: 'dot', mouth: 'smile', cheeks: true },
  lycklig: { brows: 'relaxed', eyes: 'happy', mouth: 'bigSmile', cheeks: true, symbols: ['sparkles'] },
  nojd: { eyes: 'closed', mouth: 'softSmile', cheeks: true, symbols: ['check'] },
  ledsen: { brows: 'sad', eyes: 'dot', mouth: 'frown', symbols: ['tear'] },
  besviken: { brows: 'sad', eyes: 'down', mouth: 'smallFrown', symbols: ['sigh'] },
  arg: { brows: 'angry', eyes: 'dot', mouth: 'teeth', tint: '#EE9C86', symbols: ['anger', 'steam'] },
  irriterad: { brows: 'angry', eyes: 'half', mouth: 'flat', symbols: ['lightning'] },
  sur: { brows: 'angry', eyes: 'half', mouth: 'pout', symbols: ['cloud'] },
  radd: { brows: 'sad', eyes: 'wide', mouth: 'o', tint: '#F4E9DC', symbols: ['shake', 'sweat'] },
  orolig: { brows: 'sad', eyes: 'side', mouth: 'wavy', symbols: ['sweat'] },
  nervos: { brows: 'sad', eyes: 'side', mouth: 'grimace', symbols: ['sweat2'] },
  stressad: { brows: 'knit', eyes: 'wide', mouth: 'teeth', symbols: ['clock', 'sweat2'] },
  trott: { brows: 'flat', eyes: 'sleepy', mouth: 'o', symbols: ['zzz'] },
  uttrakad: { brows: 'flat', eyes: 'half', mouth: 'flat', tilt: 8, symbols: ['dots'] },
  forvanad: { brows: 'raised', eyes: 'wide', mouth: 'o', symbols: ['exclaim'] },
  forvirrad: { brows: 'oneUp', eyes: 'spiral', mouth: 'wavy', symbols: ['questions'] },
  fundersam: { brows: 'oneUp', eyes: 'up', mouth: 'side', hand: true, symbols: ['question'] },
  skeptisk: { brows: 'oneUp', eyes: 'squint', mouth: 'side', tilt: -6 },
  stolt: { brows: 'relaxed', eyes: 'closed', mouth: 'smirk', tilt: -8, symbols: ['star'] },
  lugn: { brows: 'relaxed', eyes: 'closed', mouth: 'softSmile', symbols: ['zen'] },
  sjuk: { brows: 'sad', eyes: 'half', mouth: 'flat', tint: '#CFDCA6', symbols: ['thermometer', 'sweat'] },
  kar: { brows: 'relaxed', eyes: 'hearts', mouth: 'smile', cheeks: true, symbols: ['hearts'] },
  generad: { brows: 'sad', eyes: 'side', mouth: 'wavy', cheeks: 'strong', symbols: ['sweat'] },
  blyg: { brows: 'relaxed', eyes: 'down', mouth: 'softSmile', cheeks: true, tilt: 10 },
  smart: { brows: 'relaxed', eyes: 'dot', mouth: 'smirk', symbols: ['glasses', 'bulb'] },
  duktig: { brows: 'raised', eyes: 'dot', mouth: 'bigSmile', cheeks: true, symbols: ['medal'] },
  snall: { brows: 'relaxed', eyes: 'happy', mouth: 'smile', cheeks: true, symbols: ['halo'] },
  elak: { brows: 'angry', eyes: 'narrow', mouth: 'evil', symbols: ['horns'] },
  hungrig: { brows: 'relaxed', eyes: 'up', mouth: 'o', symbols: ['drool', 'fork'] },
  avundsjuk: { brows: 'angry', eyes: 'side', mouth: 'flat', tint: '#A9CF8C' },
};

/** A hand under the chin, for thinking. */
const chinHand = (p, s) =>
  shape('path', ['M104,196 C104,180 112,168 124,164 C136,160 146,166 146,178 C146,190 140,198 136,200 L108,200 Z'], colors(p.skin, shade(p.skin, 0.88), INK), s, { gap: 7 }) +
  shape('path', ['M128,166 C128,156 130,146 134,140 C138,140 140,146 138,156 L136,166 Z'], colors(p.skin, shade(p.skin, 0.88), INK), s + 5, { gap: 7, ink: 2 });

/** One person with one feeling, in a 200 x 200 box. */
function face(f, p, s) {
  const inner =
    hairBack(p, s) + head(p, f, s) + hairFront(p, s) +
    cheeks(f.cheeks, s + 60) + brows(f.brows, s + 70) + eyes(f.eyes, s + 80) + mouth(f.mouth, s + 150) +
    (f.symbols ?? []).map((name, i) => SYMBOLS[name](s + 400 + 50 * i)).join('');
  const tilted = f.tilt ? `<g transform="rotate(${f.tilt} 100 110)">${inner}</g>` : inner;
  return shoulders(p, s) + tilted + (f.hand ? chinHand(p, s + 600) : '');
}

/** name → [one person, three people]. */
export const FACES = Object.fromEntries(
  Object.entries(FEELINGS).map(([name, f], i) => {
    const one = (s) => face(f, PEOPLE[i % PEOPLE.length], s);
    const many = (s) => {
      const at = (x, y, scale, p, seed) => `<g transform="translate(${x} ${y}) scale(${scale})">${face(f, p, seed)}</g>`;
      const [a, b, c] = [1, 3, 5].map((k) => PEOPLE[(i + k) % PEOPLE.length]);
      return at(-18, 44, 0.78, a, s + 1000) + at(146, 44, 0.78, c, s + 3000) + at(68, 34, 0.83, b, s + 2000);
    };
    return [name, [one, many, { ground: false }]];
  }),
);
