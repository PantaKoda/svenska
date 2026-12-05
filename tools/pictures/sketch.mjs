// The hand-drawn style shared by all pictures: a flat colour, a pencil-hatch texture and a
// sketchy ink outline, as plain SVG paths (no filters). Fixed seeds: the same every time.
import rough from 'roughjs';

const gen = rough.generator();

// One decimal is enough: a third of the size and no visible difference.
const round = (d) => d.replace(/-?\d+\.\d+/g, (n) => String(Math.round(Number(n) * 10) / 10));

export function toSvg(drawable) {
  return gen
    .toPaths(drawable)
    .map((p) => `<path d="${round(p.d)}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill || 'none'}" stroke-linecap="round" stroke-linejoin="round"/>`)
    .join('');
}

/** A shape with a flat colour, a hatch texture and an inked outline. */
export function shape(kind, args, c, seed, { gap = 5.5, style = 'hachure', ink = 2.4 } = {}) {
  return (
    toSvg(gen[kind](...args, { fill: c.fill, fillStyle: 'solid', stroke: 'none', roughness: 0.5, seed })) +
    toSvg(gen[kind](...args, { fill: c.hatch, fillStyle: style, hachureGap: gap, hachureAngle: -38, fillWeight: 1.1, stroke: 'none', roughness: 1.6, seed: seed + 1 })) +
    toSvg(gen[kind](...args, { stroke: c.ink, strokeWidth: ink, roughness: 1.2, bowing: 1.4, seed: seed + 2 }))
  );
}

/** A flat patch of colour without outline (highlights, seeds). */
export const patch = (kind, args, color, seed) =>
  toSvg(gen[kind](...args, { fill: color, fillStyle: 'solid', stroke: 'none', roughness: 0.7, seed }));

/** An outline only, no fill. */
export const outline = (kind, args, color, width, seed) =>
  toSvg(gen[kind](...args, { stroke: color, strokeWidth: width, roughness: 1, bowing: 1, seed }));

export const line = (pts, color, width, seed) =>
  toSvg(gen.curve(pts, { stroke: color, strokeWidth: width, roughness: 1, seed }));

/** Straight segments through the points (a Z, a zigzag). */
export const poly = (pts, color, width, seed) =>
  toSvg(gen.linearPath(pts, { stroke: color, strokeWidth: width, roughness: 0.8, seed }));

/** A small seeded random generator, for lumps and scattered dots. */
export function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A closed smooth path through points (Catmull-Rom as cubic Béziers). */
export function closedPath(points) {
  const n = points.length;
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [points[(i - 1 + n) % n], points[i], points[(i + 1) % n], points[(i + 2) % n]];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d + ' Z';
}

export const colors = (fill, hatch, ink) => ({ fill, hatch, ink });

// ---------------------------------------------------------------- whole pictures

const ground = (seed, w, cx) =>
  toSvg(gen.ellipse(cx, 188, w, 18, { fill: 'rgba(60,45,30,0.10)', fillStyle: 'solid', stroke: 'none', roughness: 0.6, seed }));

/** One thing, 200 x 200. Faces have no shadow on the ground. */
export const single = (draw, { ground: withGround = true } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${withGround ? ground(1, 150, 100) : ''}${draw(11)}</svg>\n`;

/** Three of the same thing, 300 x 200, each drawn with its own lines. */
export const three = (draw) => {
  const at = (x, y, scale, angle, seed) =>
    `<g transform="translate(${x} ${y}) rotate(${angle} 100 120) scale(${scale})">${draw(seed)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200">${ground(2, 260, 150)}` +
    at(10, 34, 0.78, -14, 101) + at(140, 30, 0.8, 12, 202) + at(70, 46, 0.8, 2, 303) + '</svg>\n';
};

/** Several things drawn as one picture, 300 x 200. */
export const custom = (draw, { ground: withGround = true } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200">${withGround ? ground(2, 260, 150) : ''}${draw(11)}</svg>\n`;
