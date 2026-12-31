import { Box3, BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Euler, Matrix4, PlaneGeometry, SphereGeometry, TubeGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { toolkit, type ShapeName } from '@/content/site';

/** Every shape has the same number of beads, so any shape can turn into any other. */
export const COUNT = 10240;

/** What a bead is made of: the place of its colour in `looks`, see engine.ts. */
const [PEARL, CORAL, INDIGO, DARK] = [0, 1, 2, 3];

export type Shape = {
  /** x, y, z, size */
  dots: BufferAttribute;
  /** x, y, z, tag. The tag is the material, plus ten times the band the bead belongs to. */
  normals: BufferAttribute;
  /** How much of the surroundings a bead sees: 1 in the open, less in a corner. */
  shade: BufferAttribute;
  /** How it is turned when nobody touches it, and how wide and high it looks that way. */
  rest: [x: number, y: number];
  size: [w: number, h: number];
  /** How far it sways, and how fast it goes round. */
  sway: number;
  round: number;
  /** The body under the beads. */
  solid?: BufferGeometry;
};

type Dot = [x: number, y: number, z: number, size: number, nx: number, ny: number, nz: number, tag: number];
type Options = { rest?: [number, number]; sway?: number; round?: number; solid?: BufferGeometry[] };

/** Same seed, same numbers: the shapes look identical on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** How far away the reader is, in units of a shape, at the size shapes usually have on the page. */
const DISTANCE = 5.7;

/** Evenly spread directions, to look around from a bead. */
const around = Array.from({ length: 16 }, (_, i) => {
  const [y, angle] = [1 - (2 * i + 1) / 16, i * 2.39996323];
  return [Math.cos(angle) * Math.sqrt(1 - y * y), y, Math.sin(angle) * Math.sqrt(1 - y * y)];
});

const reaches = [0.13, 0.24, 0.4];

/** Looks around from every bead and counts what is in the way, on a coarse grid of the space the shape fills. */
function shadeOf(dots: Float32Array, normals: Float32Array) {
  const [cell, side] = [0.075, 40];
  const full = new Uint8Array(side ** 3);
  const at = (x: number, y: number, z: number) => {
    const i = Math.floor(x / cell + side / 2);
    const j = Math.floor(y / cell + side / 2);
    const k = Math.floor(z / cell + side / 2);
    return i < 0 || j < 0 || k < 0 || i >= side || j >= side || k >= side ? -1 : (i * side + j) * side + k;
  };
  for (let b = 0; b < COUNT; b++) if (dots[b * 4 + 3]) full[at(dots[b * 4], dots[b * 4 + 1], dots[b * 4 + 2])] = 1;
  // Half a million looks for every shape, so nothing is allocated on the way.
  return new Float32Array(COUNT).map((_, b) => {
    const [nx, ny, nz] = [normals[b * 4], normals[b * 4 + 1], normals[b * 4 + 2]];
    const [x, y, z] = [dots[b * 4] + nx * cell * 1.3, dots[b * 4 + 1] + ny * cell * 1.3, dots[b * 4 + 2] + nz * cell * 1.3];
    let hidden = 0;
    for (const d of around) for (const far of reaches) {
      if (full[at(x + (nx + d[0] * 0.9) * far, y + (ny + d[1] * 0.9) * far, z + (nz + d[2] * 0.9) * far)]) {
        hidden += 1 - far;
        break;
      }
    }
    return 1 - Math.min(0.85, (hidden / around.length) * 1.5);
  });
}

/** Centres and scales a set of beads as seen at rest, brings it to COUNT, and orders it so neighbours travel together. */
function finish(all: Dot[], { rest = [0, 0], sway = 0.22, round = 0, solid = [] }: Options = {}): Shape {
  const random = seeded(7);
  const turn = new Matrix4().makeRotationFromEuler(new Euler(rest[0], rest[1], 0));
  const bounds = new Box3();
  const p = new Vector3();
  for (const [x, y, z] of all) bounds.expandByPoint(p.set(x, y, z).applyMatrix4(turn));
  const seen = bounds.getSize(new Vector3());
  const scale = 2 / Math.max(seen.x, seen.y);
  const centre = bounds.getCenter(new Vector3());
  // Near parts look larger, so the space it needs is measured in perspective.
  const size: [number, number] = [0, 0];
  for (const [x, y, z] of all) {
    p.set(x, y, z).applyMatrix4(turn).sub(centre).multiplyScalar(scale);
    const closer = DISTANCE / (DISTANCE - p.z);
    size[0] = Math.max(size[0], Math.abs(p.x) * closer * 2);
    size[1] = Math.max(size[1], Math.abs(p.y) * closer * 2);
  }
  const middle = centre.applyMatrix4(turn.invert()).toArray();

  const picked = all.length > COUNT ? all.sort(() => random() - 0.5).slice(0, COUNT) : all.slice();
  // Spare beads wait, invisible, inside visible ones.
  while (picked.length < COUNT) {
    const [x, y, z, , nx, ny, nz, tag] = all[(random() * all.length) | 0];
    picked.push([x, y, z, 0, nx, ny, nz, tag]);
  }
  const ordered = picked.map((dot) => ({ dot, key: dot[0] * 0.6 + dot[1] + random() * 0.7 })).sort((a, b) => a.key - b.key);

  const dots = new Float32Array(COUNT * 4);
  const normals = new Float32Array(COUNT * 4);
  ordered.forEach(({ dot }, i) => {
    for (let a = 0; a < 3; a++) dots[i * 4 + a] = (dot[a] - middle[a]) * scale;
    dots[i * 4 + 3] = dot[3] * scale;
    normals.set(dot.slice(4), i * 4);
  });

  const hull = solid.length ? mergeGeometries(solid.map((g) => g.toNonIndexed())) : undefined;
  hull?.translate(-middle[0], -middle[1], -middle[2]).scale(scale, scale, scale);
  return {
    dots: new BufferAttribute(dots, 4), normals: new BufferAttribute(normals, 4), shade: new BufferAttribute(shadeOf(dots, normals), 1),
    rest, size, sway, round, solid: hull,
  };
}

/** Calls `at` for each place of a flat layer of beads: rows offset by half a step. */
function screen(w: number, h: number, step: number, at: (x: number, y: number) => void) {
  const rows = Math.max(1, Math.round(h / (step * 0.866)));
  const columns = Math.max(1, Math.round(w / step));
  for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) {
    at(((c + (r % 2 ? 0.75 : 0.25)) / columns - 0.5) * w, ((r + 0.5) / rows - 0.5) * h);
  }
}

/** The six faces of a box. */
function box(out: Dot[], [cx, cy, cz]: number[], [w, h, d]: number[], step: number, tag = PEARL) {
  const s = step * 1.06;
  for (const side of [1, -1]) {
    screen(w, h, step, (x, y) => out.push([cx + x, cy + y, cz + (side * d) / 2, s, 0, 0, side, tag]));
    screen(d, h, step, (z, y) => out.push([cx + (side * w) / 2, cy + y, cz + z, s, side, 0, 0, tag]));
    screen(w, d, step, (x, z) => out.push([cx + x, cy + (side * h) / 2, cz + z, s, 0, side, 0, tag]));
  }
}

const block = ([x, y, z]: number[], [w, h, d]: number[], inset = 0.015) =>
  new BoxGeometry(Math.max(0.001, w - inset), Math.max(0.001, h - inset), Math.max(0.001, d - inset)).translate(x, y, z);

type Picture = { w: number; h: number; data: Uint8ClampedArray };

function raster(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): Picture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  draw(context);
  return { w, h, data: context.getImageData(0, 0, w, h).data };
}

async function photo(path: string, size: number, touch?: (c: CanvasRenderingContext2D) => void): Promise<Picture> {
  const image = new Image();
  image.src = `${process.env.NEXT_PUBLIC_BASE_PATH}${path}`;
  await image.decode();
  const h = Math.round((size * image.naturalHeight) / image.naturalWidth);
  return raster(size, h, (c) => {
    c.drawImage(image, 0, 0, size, h);
    touch?.(c);
  });
}

/** Moves beads apart until they sit evenly among the ones that hold still. */
function spread(free: number[][], fixed: number[][], gap: number) {
  const reach = gap * 1.3;
  const far = gap * 2;
  const cell = ([x, y]: number[]) => Math.floor(x / far) * 4096 + Math.floor(y / far);
  const cells = new Map<number, number[][]>();
  for (const list of [fixed, free]) for (const p of list) {
    const found = cells.get(cell(p));
    if (found) found.push(p);
    else cells.set(cell(p), [p]);
  }
  // Nobody moves further than a step, so everyone keeps the same neighbours.
  const near = free.map((p) => {
    const list: number[][] = [];
    for (const i of [-4096, 0, 4096]) for (const j of [-1, 0, 1]) for (const q of cells.get(cell(p) + i + j) ?? []) {
      if (q !== p && Math.abs(q[0] - p[0]) < far && Math.abs(q[1] - p[1]) < far) list.push(q);
    }
    return list;
  });
  for (let round = 0; round < 12; round++) free.forEach((p, i) => {
    let x = 0;
    let y = 0;
    for (const q of near[i]) {
      const dx = p[0] - q[0];
      const dy = p[1] - q[1];
      const d = Math.sqrt(dx * dx + dy * dy);
      if (!d || d > reach) continue;
      x += (dx / d) * (reach - d) * 0.25;
      y += (dy / d) * (reach - d) * 0.25;
    }
    p[0] += x;
    p[1] += y;
  });
}

type Loop = { path: number[][]; long: number[]; total: number };

/**
 * Walks around an area on a fine grid, keeping it on the right. Every outline, holes included, is a closed loop.
 * The middle of the area is at 0, 0.
 */
function outlines(w: number, h: number, grain: number, isInside: (x: number, y: number) => boolean): Loop[] {
  const [gw, gh] = [Math.ceil(w / grain) + 3, Math.ceil(h / grain) + 3];
  const inside = new Uint8Array(gw * gh).map((_, i) => {
    const [x, y] = [i % gw, Math.floor(i / gw)];
    // Kept free all round, so that a loop can close at the edge.
    return x && y && x < gw - 1 && y < gh - 1 && isInside((x - 1) * grain - w / 2, h / 2 - (y - 1) * grain) ? 1 : 0;
  });
  const seen = new Uint8Array(inside.length);
  const loops: Loop[] = [];
  for (let start = gw; start < inside.length; start++) {
    if (!inside[start] || inside[start - gw] || seen[start]) continue;
    const steps: number[][] = [];
    let [x, y, dx, dy] = [start % gw, Math.floor(start / gw), 1, 0];
    const ahead = (side: number) => inside[(y + (dy + dx * side - 1) / 2) * gw + x + (dx - dy * side - 1) / 2];
    do {
      if (dx === 1) seen[y * gw + x] = 1;
      steps.push([(x + dx / 2 - 1.5) * grain - w / 2, h / 2 - (y + dy / 2 - 1.5) * grain]);
      x += dx;
      y += dy;
      if (ahead(-1)) [dx, dy] = [dy, -dx];
      else if (!ahead(1)) [dx, dy] = [-dy, dx];
    } while (y * gw + x !== start || dx !== 1);
    const n = steps.length;
    if (n < 20) continue;
    // The grid makes a staircase of it. An average over nine steps makes it a line.
    const path = steps.map((_, i) => {
      const p = [0, 0];
      for (let k = i + n - 4; k <= i + n + 4; k++) {
        p[0] += steps[k % n][0] / 9;
        p[1] += steps[k % n][1] / 9;
      }
      return p;
    });
    const long = path.map((p, i) => Math.hypot(path[(i + 1) % n][0] - p[0], path[(i + 1) % n][1] - p[1]));
    loops.push({ path, long, total: long.reduce((sum, l) => sum + l) });
  }
  return loops;
}

/** Evenly spaced points along the loops, each with the direction that faces out. */
function walk(loops: Loop[], gap: number, at: (x: number, y: number, nx: number, ny: number, k: number) => void) {
  for (const { path, long, total } of loops) {
    const n = path.length;
    const count = 2 * Math.round(total / gap / 2);
    for (let i = 0, k = 0, walked = 0; i < n; walked += long[i++]) {
      for (; k < count && (k * total) / count < walked + long[i]; k++) {
        const t = ((k * total) / count - walked) / long[i];
        const [[ax, ay], [bx, by], [cx, cy], [dx, dy]] = [n - 3, 0, 1, 4].map((j) => path[(i + j) % n]);
        const length = Math.hypot(dx - ax, dy - ay) || 1;
        at(bx + (cx - bx) * t, by + (cy - by) * t, (ay - dy) / length, (dx - ax) / length, k);
      }
    }
  }
}

const compass = Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)]);

/** Gives a flat drawing thickness: an even line of beads around it, a layer inside that line, and walls behind it. */
function extrude(
  out: Dot[],
  picture: Picture,
  { step, depth, back = step, isInk, tag = () => PEARL }: {
    step: number;
    depth: number;
    /** Step of the back, which is rarely seen and can do with fewer beads. */
    back?: number;
    isInk: (r: number, g: number, b: number, a: number) => boolean;
    tag?: (x: number, y: number) => number;
  },
) {
  const { w, h, data } = picture;
  const ink = (x: number, y: number) => {
    const px = Math.round(x + w / 2);
    const py = Math.round(h / 2 - y);
    if (px < 0 || py < 0 || px >= w || py >= h) return false;
    const i = (py * w + px) * 4;
    return isInk(data[i], data[i + 1], data[i + 2], data[i + 3]);
  };

  const loops = outlines(w, h, step / 5, ink);

  for (const [side, gap] of [[1, step], [-1, back]]) {
    const z = (side * depth) / 2;
    // The line catches the light like a bevel.
    const line: Dot[] = [];
    walk(loops, gap, (x, y, nx, ny) => line.push([x, y, z, gap, nx * 0.36, ny * 0.36, side * 0.93, tag(x, y)]));
    const fill: [number, number][] = [];
    screen(w, h, gap, (x, y) => compass.every(([cos, sin]) => ink(x + cos * gap * 0.8, y + sin * gap * 0.8)) && fill.push([x, y]));
    spread(fill, line, gap);
    out.push(...line, ...fill.map(([x, y]): Dot => [x, y, z, gap, 0, 0, side, tag(x, y)]));
  }
  const layers = Math.max(2, Math.round(depth / step));
  walk(loops, step, (x, y, nx, ny, k) => {
    for (let l = 0; l < layers; l++) out.push([x, y, ((l + (k % 2 ? 0.75 : 0.25)) / layers - 0.5) * depth, step, nx, ny, 0, tag(x, y)]);
  });
}

const isDark = (r: number, _g: number, _b: number, a: number) => a > 128 && r < 128;
const isDrawn = (_r: number, _g: number, _b: number, a: number) => a > 128;

/** Lettering, in the typeface of the site. */
async function letters(text: string, w: number, h: number, px: number, step: number, depth: number, options: Options) {
  await document.fonts.ready;
  const picture = raster(w, h, (c) => {
    c.font = `650 ${px}px ${getComputedStyle(document.body).fontFamily}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, w / 2, h / 2);
  });
  const out: Dot[] = [];
  extrude(out, picture, { step, depth, isInk: isDrawn });
  return finish(out, options);
}

const make: Record<ShapeName, () => Shape | Promise<Shape>> = {
  /** An S, wound from one string of beads. */
  loop() {
    const path: Vector3[] = [];
    const arc = (cy: number, from: number, to: number, skip = 0) => {
      for (let i = skip; i < 16; i++) {
        const angle = ((from + ((to - from) * i) / 15) * Math.PI) / 180;
        path.push(new Vector3(Math.cos(angle) * 0.64, cy + Math.sin(angle) * 0.5, 0));
      }
    };
    arc(0.5, 24, 270);
    arc(-0.5, 90, -156, 1);
    path.forEach((p, i) => (p.z = 0.3 * Math.sin((i / (path.length - 1)) * Math.PI * 2)));
    const curve = new CatmullRomCurve3(path, false, 'centripetal');

    const [radius, step] = [0.272, 0.0425];
    const length = curve.getLength();
    const rows = Math.round(length / (step * 0.866));
    const wide = Math.round((2 * Math.PI * radius) / step);
    const { tangents, normals, binormals } = curve.computeFrenetFrames(rows);
    const out: Dot[] = [];
    const ring = (row: number, odd: number, at: Vector3, r: number, lean: number, count: number, bend?: Vector3) => {
      for (let k = 0; k < count; k++) {
        const angle = ((k + (odd % 2) / 2) / count) * Math.PI * 2;
        const side = normals[row].clone().multiplyScalar(Math.cos(angle)).addScaledVector(binormals[row], Math.sin(angle));
        const normal = side.clone().multiplyScalar(Math.sqrt(1 - lean * lean)).addScaledVector(tangents[row], lean);
        const p = at.clone().addScaledVector(side, r);
        // Outside a bend the rows are further apart, so the beads there are larger, and inside it smaller.
        const stretch = bend ? 1 - r * side.dot(bend) : 1;
        out.push([p.x, p.y, p.z, step * 1.08 * Math.min(1.36, Math.max(0.72, stretch ** 0.7)), normal.x, normal.y, normal.z, PEARL]);
      }
    };
    for (let row = 0; row <= rows; row++) {
      const [a, b] = [Math.max(0, row - 2), Math.min(rows, row + 2)];
      const bend = tangents[b].clone().sub(tangents[a]).multiplyScalar(rows / length / (b - a));
      ring(row, row, curve.getPointAt(row / rows), radius, 0, wide, bend);
    }
    for (const [row, way] of [[0, -1], [rows, 1]]) {
      const steps = Math.round((radius * Math.PI) / 2 / (step * 0.866));
      for (let i = 1; i <= steps; i++) {
        const lift = (i / steps) * (Math.PI / 2);
        const centre = curve.getPointAt(row / rows).addScaledVector(tangents[row], way * Math.sin(lift) * radius);
        ring(row, row + i, centre, Math.cos(lift) * radius, way * Math.sin(lift), Math.max(1, Math.round(wide * Math.cos(lift))));
      }
    }
    const caps = [0, 1].map((t) => new SphereGeometry(radius * 0.93, 20, 14).translate(...curve.getPointAt(t).toArray()));
    return finish(out, { rest: [0.05, -0.32], sway: 0.24, solid: [new TubeGeometry(curve, 160, radius * 0.93, 22), ...caps] });
  },

  /**
   * AiRec's own output as a landscape: its content model's map of 9,737 films. Crowds rise. Animated films are coral.
   * films.bin is a 96 x 96 grid of heights, then the same grid marking where most films are animated.
   */
  async films() {
    const file = await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH}/films.bin`);
    const map = new Uint16Array(await file.arrayBuffer());
    const size = 96;
    const read = (x: number, y: number, layer = 0) => {
      const u = Math.min(size - 1.001, Math.max(0, ((x + 1) / 2) * (size - 1)));
      const v = Math.min(size - 1.001, Math.max(0, ((1 - y) / 2) * (size - 1)));
      const i = layer * size * size + Math.floor(v) * size + Math.floor(u);
      const [a, b] = [u % 1, v % 1];
      return ((map[i] * (1 - a) + map[i + 1] * a) * (1 - b) + (map[i + size] * (1 - a) + map[i + size + 1] * a) * b) / 65535;
    };
    // Rounded a little, so the lines run smoothly.
    const near = [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => [i * 0.022, j * 0.022]));
    const height = (x: number, y: number) => near.reduce((sum, [i, j]) => sum + read(x + i, y + j), 0) / near.length;
    const out: Dot[] = [];
    const [step, rise, floor, levels] = [0.0245, 0.0262, 0.05, 20];
    // Every line is found on the same grid, so the heights on it are worked out once.
    const grain = 0.0085;
    const wide = Math.ceil(2 / grain) + 1;
    const heights = new Float32Array(wide * wide).map((_, i) => height((i % wide) * grain - 1, 1 - Math.floor(i / wide) * grain));
    const known = (x: number, y: number) => heights[Math.round((1 - y) / grain) * wide + Math.round((x + 1) / grain)];
    for (let k = 0; k < levels; k++) {
      const level = floor + (k / levels) ** 1.15 * (0.98 - floor);
      walk(outlines(2, 2, grain, (x, y) => known(x, y) > level), step, (x, y, nx, ny) => {
        out.push([x, y, k * rise, step * 1.12, nx * 0.75, ny * 0.75, 0.66, read(x, y, 1) > 0.5 ? CORAL : PEARL]);
      });
    }
    // Tops above the last line, and a square of beads for it all to stand on.
    for (let i = 0; i <= 80; i++) for (const side of [-1, 1]) {
      const along = (i / 80) * 2 - 1;
      out.push([along, side, 0, step, 0, 0, 1, PEARL], [side, along, 0, step, 0, 0, 1, PEARL]);
    }
    const ground = new PlaneGeometry(2, 2, 110, 110);
    const at = ground.getAttribute('position');
    for (let i = 0; i < at.count; i++) {
      const t = Math.max(0, (height(at.getX(i), at.getY(i)) - floor) / (0.98 - floor)) ** (1 / 1.15);
      at.setZ(i, t * levels * rise - 0.02);
    }
    return finish(out, { rest: [-0.98, 0.22], sway: 0.16, solid: [ground] });
  },

  /** Candles, pearl for a rise and indigo for a fall, with a string of coral beads for the moving average. */
  candles() {
    const out: Dot[] = [];
    const solid: BufferGeometry[] = [];
    const [gap, step] = [0.2, 0.0262];
    const moves = [0.2, -0.13, 0.24, 0.2, -0.17, 0.3, 0.16, -0.14, 0.34, 0.26];
    let price = 0;
    const closes: number[] = [];
    moves.forEach((move, i) => {
      const [low, high] = [Math.min(price, price + move), Math.max(price, price + move)];
      price += move;
      closes.push(price);
      const x = (i - (moves.length - 1) / 2) * gap;
      const size = [0.13, high - low, 0.13];
      const tag = move > 0 ? PEARL : INDIGO;
      box(out, [x, (low + high) / 2, 0], size, step, tag);
      solid.push(block([x, (low + high) / 2, 0], size));
      const [down, up] = [0.07 + (i % 3) * 0.03, 0.08 + ((i + 1) % 3) * 0.035];
      for (let y = step * 0.7; y < Math.max(down, up); y += step * 0.86) {
        if (y < down) out.push([x, low - y, 0, step, 0, 0, 1, tag]);
        if (y < up) out.push([x, high + y, 0, step, 0, 0, 1, tag]);
      }
    });
    const average = closes.map((_, i) => closes.slice(Math.max(0, i - 2), i + 1).reduce((a, b) => a + b) / Math.min(i + 1, 3));
    const track = new CatmullRomCurve3(average.map((y, i) => new Vector3((i - (moves.length - 1) / 2) * gap, y - 0.1, 0.17)));
    const beads = Math.round(track.getLength() / 0.034);
    for (let i = 0; i <= beads; i++) {
      const p = track.getPointAt(i / beads);
      out.push([p.x, p.y, p.z, 0.041, 0, 0.3, 0.95, CORAL]);
    }
    return finish(out, { rest: [0.16, -0.5], sway: 0.2, solid });
  },

  /** Hollow's logo: a frame, and the core it protects. */
  hollow() {
    const [size, step] = [400, 8.1];
    const out: Dot[] = [];
    const frame = raster(size, size, (c) => {
      c.beginPath();
      c.roundRect(4, 4, 392, 392, 64);
      c.roundRect(76, 76, 248, 248, 22);
      c.fill('evenodd');
    });
    const core = raster(size, size, (c) => {
      c.beginPath();
      c.roundRect(146, 146, 108, 108, 14);
      c.fill();
    });
    extrude(out, frame, { step, depth: 120, isInk: isDrawn });
    extrude(out, core, { step, depth: 108, isInk: isDrawn, tag: () => CORAL });
    const solid = [
      block([0, 160, 0], [300, 72, 120], 8), block([0, -160, 0], [300, 72, 120], 8),
      block([160, 0, 0], [72, 300, 120], 8), block([-160, 0, 0], [72, 300, 120], 8),
      block([0, 0, 0], [108, 108, 108], 10),
    ];
    return finish(out, { rest: [0.3, -0.58], sway: 0.3, solid });
  },

  /** Wally's logo: the wallet, two cards and the clasp. */
  async wallet() {
    // The button on the clasp is smaller than two beads, so it is cut a little wider to read as a ring.
    const picture = await photo('/wally.png', 444, (c) => {
      c.globalCompositeOperation = 'destination-out';
      c.arc(340, 284, 12, 0, 7);
      c.fill();
    });
    const out: Dot[] = [];
    extrude(out, picture, { step: 6.6, depth: 56, back: 11, isInk: isDark, tag: (x, y) => (Math.hypot(Math.min(0, x - 97), y + 60) < 54 ? CORAL : PEARL) });
    return finish(out, { rest: [0.14, -0.5], sway: 0.3 });
  },

  /** Three sheets of paper. The one in front has a letterhead, a table and a total. */
  invoice() {
    const [w, h, step] = [500, 690, 15];
    const { data } = raster(w, h, (c) => {
      const bar = (x: number, y: number, width: number, height = 15) => c.fillRect(x, y, width, height);
      c.fillStyle = '#f00';
      bar(46, 52, 104, 56);
      c.fillStyle = '#000';
      [130, 88].forEach((width, i) => bar(454 - width, 56 + i * 36, width));
      [180, 140].forEach((width, i) => bar(46, 168 + i * 36, width));
      for (let row = 0; row < 4; row++) {
        bar(46, 292 + row * 50, [196, 150, 214, 168][row]);
        bar(376, 292 + row * 50, 78);
      }
      c.fillStyle = '#f00';
      bar(262, 548, 192, 70);
    });
    const out: Dot[] = [];
    const solid: BufferGeometry[] = [];
    for (let k = 0; k < 3; k++) {
      const [ox, oy, oz] = [k * 74, k * 52, k * -150];
      screen(w, h, step, (x, y) => {
        const i = (Math.min(h - 1, Math.round(h / 2 - y)) * w + Math.min(w - 1, Math.round(x + w / 2))) * 4;
        const inked = !k && data[i + 3] > 128;
        out.push([x + ox, y + oy, oz + (inked ? 9 : 0), step * 1.04, 0, 0, 1, !inked ? PEARL : data[i] > 128 ? CORAL : DARK]);
      });
      // The edge of the paper, three beads thick.
      for (const back of [0, 1, 2]) {
        const z = oz - back * step * 0.87;
        for (const side of [1, -1]) {
          for (let x = -w / 2; x <= w / 2; x += step) out.push([x + ox, (side * h) / 2 + oy, z, step * 1.04, 0, side * 0.9, 0.44, PEARL]);
          for (let y = -h / 2; y <= h / 2; y += step) out.push([(side * w) / 2 + ox, y + oy, z, step * 1.04, side * 0.9, 0, 0.44, PEARL]);
        }
      }
      solid.push(block([ox, oy, oz - step], [w - 8, h - 8, step * 1.4], 0));
    }
    return finish(out, { rest: [0.1, -0.5], sway: 0.2, solid });
  },

  /** A globe cut into one band per skill group, each as thick as the group is large. The tens of a tag are its band. */
  sphere() {
    const out: Dot[] = [];
    const step = 0.0375;
    const total = toolkit.reduce((n, g) => n + g.skills.length, 0);
    const edges = toolkit.reduce((list, g) => [...list, list[list.length - 1] + g.skills.length / total], [0]);
    const rows = Math.round(Math.PI / (step * 0.866));
    for (let r = 0; r < rows; r++) {
      const polar = ((r + 0.5) / rows) * Math.PI;
      const down = (1 - Math.cos(polar)) / 2;
      const band = edges.findIndex((edge) => edge > down);
      if (edges.some((edge) => edge > 0 && edge < 1 && Math.abs(edge - down) < 0.013)) continue;
      const count = Math.max(1, Math.round((2 * Math.PI * Math.sin(polar)) / step));
      for (let k = 0; k < count; k++) {
        const angle = ((k + (r % 2) / 2) / count) * Math.PI * 2;
        const n = [Math.sin(polar) * Math.cos(angle), Math.cos(polar), Math.sin(polar) * Math.sin(angle)];
        out.push([n[0], n[1], n[2], step * 1.04, n[0], n[1], n[2], band * 10 + PEARL]);
      }
    }
    // The core keeps the gaps between the bands even: without it, the far side shows through them.
    return finish(out, { rest: [0.32, 0], sway: 0, round: 0.12, solid: [new SphereGeometry(0.97, 64, 40)] });
  },

  at: () => letters('@', 520, 560, 500, 7.6, 86, { rest: [0.06, -0.42], sway: 0.3 }),

  lost: () => letters('404', 900, 420, 420, 9.4, 100, { rest: [0.08, -0.36], sway: 0.26 }),
};

const ready = new Map<ShapeName, Shape>();
const waiting = new Set<ShapeName>();

/** Returns the shape if it exists yet. If not, starts building it. */
export function shape(name: ShapeName): Shape | undefined {
  if (!waiting.has(name)) {
    waiting.add(name);
    Promise.resolve(make[name]()).then((s) => ready.set(name, s), (error) => console.error(`Shape "${name}" failed`, error));
  }
  return ready.get(name);
}

const idle = (run: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 1500 }) : setTimeout(run, 80));

/** Builds shapes one by one in spare moments, so that scrolling never has to wait for them. */
export function prepare(names: ShapeName[]) {
  const name = names.find((n) => !waiting.has(n));
  if (name) idle(() => { shape(name); prepare(names); });
}
