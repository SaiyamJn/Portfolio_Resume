import { Box3, BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Euler, Matrix4, PlaneGeometry, TubeGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { toolkit, type ShapeName } from '@/content/site';

/** Every shape has the same number of dots, so any shape can turn into any other. */
export const COUNT = 10240;

/**
 * What a dot's `tag` means: the number of an ink, a place in a flow that runs through all of them, or a band that
 * can be lit, which also is its ink. A fraction between two inks mixes their dots. The inks themselves are --inks
 * in app/globals.css, one set of six for each ground.
 */
export const INK = 0;
export const FLOW = 1;
export const BAND = 2;

export type Shape = {
  /** x, y, z, size */
  dots: BufferAttribute;
  /** x, y, z, tag. A zero normal means the dot ignores the light. */
  normals: BufferAttribute;
  mode: number;
  /** The bands that take turns in the light. */
  bands: number[];
  /** How it is turned when nobody touches it, and how wide and high it looks that way. */
  rest: [x: number, y: number];
  size: [w: number, h: number];
  sway: number;
  /** Invisible, but hides the dots behind it. */
  solid?: BufferGeometry;
};

type Dot = [x: number, y: number, z: number, size: number, nx: number, ny: number, nz: number, tag: number];
type Options = { rest?: [number, number]; sway?: number; mode?: number; solid?: BufferGeometry[]; fit?: boolean };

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

/** Centres and scales a set of dots as seen at rest, brings it to COUNT, and orders it so neighbours travel together. */
function finish(all: Dot[], { rest = [0, 0], sway = 0.22, mode = INK, solid = [], fit = true }: Options = {}): Shape {
  const random = seeded(7);
  const turn = new Matrix4().makeRotationFromEuler(new Euler(rest[0], rest[1], 0));
  const bounds = new Box3();
  const p = new Vector3();
  for (const [x, y, z] of all) bounds.expandByPoint(p.set(x, y, z).applyMatrix4(turn));
  const seen = bounds.getSize(new Vector3());
  const scale = fit ? 2 / Math.max(seen.x, seen.y) : 1;
  const centre = fit ? bounds.getCenter(new Vector3()) : new Vector3();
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
  // Spare dots wait, invisible, on top of visible ones.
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
    dots: new BufferAttribute(dots, 4), normals: new BufferAttribute(normals, 4),
    mode, bands: mode === BAND ? [...new Set(all.map((dot) => dot[7]))].sort() : [],
    rest, size, sway, solid: hull,
  };
}

/** Calls `at` for each point of a halftone screen: rows offset by half a step. */
function screen(w: number, h: number, step: number, at: (x: number, y: number) => void) {
  const rows = Math.max(1, Math.round(h / (step * 0.866)));
  const columns = Math.max(1, Math.round(w / step));
  for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) {
    at(((c + (r % 2 ? 0.75 : 0.25)) / columns - 0.5) * w, ((r + 0.5) / rows - 0.5) * h);
  }
}

/** The six faces of a box. */
function box(out: Dot[], [cx, cy, cz]: number[], [w, h, d]: number[], step: number, { size = 1, tag = 0 } = {}) {
  const s = step * size;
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

/** Moves dots apart until they sit evenly among the ones that hold still. */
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

const compass = Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)]);

/** Gives a flat drawing thickness: an even line of dots around it, a halftone inside that line, and walls behind it. */
function extrude(
  out: Dot[],
  picture: Picture,
  { step, depth, back = step, isInk, tag = () => 0, wall = 1 }: {
    step: number;
    depth: number;
    /** Step of the back, which is rarely seen and can do with fewer dots. */
    back?: number;
    isInk: (r: number, g: number, b: number, a: number) => boolean;
    tag?: (x: number, y: number) => number;
    /** The ink of the sides. */
    wall?: number;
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

  // Walk around the ink on a fine grid, keeping it on the right. Every outline, holes included, is a closed loop.
  const grain = step / 5;
  const [gw, gh] = [Math.ceil(w / grain) + 3, Math.ceil(h / grain) + 3];
  const inside = new Uint8Array(gw * gh).map((_, i) => (ink(((i % gw) - 1) * grain - w / 2, h / 2 - (Math.floor(i / gw) - 1) * grain) ? 1 : 0));
  const seen = new Uint8Array(inside.length);
  const loops: { path: number[][]; long: number[]; total: number }[] = [];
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

  /** Evenly spaced points on the outlines, each with the direction that faces out. */
  const outline = (gap: number, at: (x: number, y: number, nx: number, ny: number, k: number) => void) => {
    for (const { path, long, total } of loops) {
      const n = path.length;
      const count = 2 * Math.round(total / gap / 2);
      for (let i = 0, k = 0, walked = 0; i < n; walked += long[i++]) {
        for (; k < count && (k * total) / count < walked + long[i]; k++) {
          const t = ((k * total) / count - walked) / long[i];
          const [[ax, ay], [bx, by], [cx, cy], [dx, dy]] = [n - 3, 0, 1, 4].map((j) => path[(i + j) % n]);
          const length = Math.hypot(dx - ax, dy - ay);
          at(bx + (cx - bx) * t, by + (cy - by) * t, (ay - dy) / length, (dx - ax) / length, k);
        }
      }
    }
  };

  for (const [side, gap] of [[1, step], [-1, back]]) {
    const z = (side * depth) / 2;
    // The line catches the light like a bevel.
    const line: Dot[] = [];
    outline(gap, (x, y, nx, ny) => line.push([x, y, z, gap, nx * 0.36, ny * 0.36, side * 0.93, tag(x, y)]));
    const fill: [number, number][] = [];
    screen(w, h, gap, (x, y) => compass.every(([cos, sin]) => ink(x + cos * gap * 0.8, y + sin * gap * 0.8)) && fill.push([x, y]));
    spread(fill, line, gap);
    out.push(...line, ...fill.map(([x, y]): Dot => [x, y, z, gap, 0, 0, side, tag(x, y)]));
  }
  const layers = Math.max(2, Math.round(depth / step));
  outline(step, (x, y, nx, ny, k) => {
    for (let l = 0; l < layers; l++) out.push([x, y, ((l + (k % 2 ? 0.75 : 0.25)) / layers - 0.5) * depth, step, nx, ny, 0, wall]);
  });
}

const isDark = (r: number, _g: number, _b: number, a: number) => a > 128 && r < 128;
const isDrawn = (_r: number, _g: number, _b: number, a: number) => a > 128;

/** A sheet of paper with something on it, and more sheets behind. The inks count as follows on the grounds it uses. */
const [TEXT, PAPER, RED, BLUE] = [0, 1, 2, 3];

function pages(draw: (c: CanvasRenderingContext2D) => void, behind: number, rest: [number, number]) {
  const [w, h, step] = [500, 700, 10];
  const { data } = raster(w, h, draw);
  const out: Dot[] = [];
  const solid: BufferGeometry[] = [];
  for (let k = 0; k <= behind; k++) {
    const [ox, oy, oz] = [k * 62, k * 46, k * -170];
    screen(w, h, k ? step * 1.35 : step, (x, y) => {
      const i = (Math.min(h - 1, Math.round(h / 2 - y)) * w + Math.min(w - 1, Math.round(x + w / 2))) * 4;
      const inked = !k && data[i + 3] > 100;
      const tag = !inked ? PAPER : data[i + 2] > 128 ? BLUE : data[i] > 128 ? RED : TEXT;
      out.push([x + ox, y + oy, oz + (inked ? 14 : 0), step * (inked ? 1.05 : k ? 0.62 : 0.84), 0, 0, 0, tag]);
    });
    for (const side of [1, -1]) {
      for (let x = -w / 2; x <= w / 2; x += step) out.push([x + ox, (side * h) / 2 + oy, oz, step * 0.84, 0, 0, 0, PAPER]);
      for (let y = -h / 2; y <= h / 2; y += step) out.push([(side * w) / 2 + ox, y + oy, oz, step * 0.84, 0, 0, 0, PAPER]);
    }
    solid.push(block([ox, oy, oz - 6], [w, h, 4], 0));
  }
  return finish(out, { rest, sway: 0.18, solid });
}

const lines = (c: CanvasRenderingContext2D, x: number, y: number, widths: number[], height: number, gap: number) =>
  widths.forEach((width, i) => c.fillRect(x, y + i * gap, width, height));

const make: Record<ShapeName, () => Shape | Promise<Shape>> = {
  /** A flat halftone sheet over the whole window. The site opens from it. */
  sheet() {
    const out: Dot[] = [];
    screen(4.4, 2.3, 0.0345, (x, y) => out.push([x, y, 0, 0.0085, 0, 0, 0, 1 + (x / 4.4 + 0.5) * 4.9]));
    return finish(out, { fit: false, sway: 0 });
  },

  /** Dust: the dots shrink to nothing where the page needs quiet. */
  none() {
    const out: Dot[] = [];
    screen(2.6, 2, 0.0243, (x, y) => out.push([x, y, 0, 0, 0, 0, 0, 0]));
    return finish(out, { sway: 0 });
  },

  /** An S, drawn as one continuous loop of work with all six inks running along it. */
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

    const [radius, step] = [0.265, 0.0328];
    const rows = Math.round(curve.getLength() / (step * 0.866));
    const around = Math.round((2 * Math.PI * radius) / step);
    const { tangents, normals, binormals } = curve.computeFrenetFrames(rows);
    const out: Dot[] = [];
    let turns = 0;
    const ring = (row: number, at: Vector3, r: number, lean: number, along: number, count: number) => {
      turns++;
      for (let k = 0; k < count; k++) {
        // Its place along the S, and after the point a number that spreads evenly over neighbours.
        const tag = Math.floor(along * 4096) + ((k * 0.7548777 + turns * 0.5698403) % 1) * 0.98;
        const angle = ((k + (row % 2) / 2) / count) * Math.PI * 2;
        const side = normals[row].clone().multiplyScalar(Math.cos(angle)).addScaledVector(binormals[row], Math.sin(angle));
        const normal = side.clone().multiplyScalar(Math.sqrt(1 - lean * lean)).addScaledVector(tangents[row], lean);
        const p = at.clone().addScaledVector(side, r);
        out.push([p.x, p.y, p.z, step, normal.x, normal.y, normal.z, tag]);
      }
    };
    for (let row = 0; row <= rows; row++) ring(row, curve.getPointAt(row / rows), radius, 0, row / rows, around);
    for (const [row, way] of [[0, -1], [rows, 1]]) {
      const steps = Math.round((radius * Math.PI) / 2 / (step * 0.866));
      for (let i = 1; i <= steps; i++) {
        const lift = (i / steps) * (Math.PI / 2);
        const centre = curve.getPointAt(row / rows).addScaledVector(tangents[row], way * Math.sin(lift) * radius);
        ring(row, centre, Math.cos(lift) * radius, way * Math.sin(lift), row / rows, Math.max(1, Math.round(around * Math.cos(lift))));
      }
    }
    return finish(out, { mode: FLOW, rest: [0.05, -0.32], sway: 0.3, solid: [new TubeGeometry(curve, 120, radius * 0.94, 18)] });
  },

  /**
   * AiRec's own output as a landscape: its content model's map of 9,737 films. Crowds rise, and the ink follows the
   * height. Animation has an ink of its own.
   * films.bin is a 96 x 96 grid of heights, then the same grid marking where most films are animated.
   */
  async films() {
    const file = await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH}/films.bin`);
    const map = new Uint16Array(await file.arrayBuffer());
    const size = 96;
    const read = (x: number, y: number, layer = 0) => {
      const [u, v] = [((x + 1) / 2) * (size - 1), ((1 - y) / 2) * (size - 1)].map((n) => Math.min(size - 1.001, Math.max(0, n)));
      const i = layer * size * size + Math.floor(v) * size + Math.floor(u);
      const [a, b] = [u % 1, v % 1];
      return ((map[i] * (1 - a) + map[i + 1] * a) * (1 - b) + (map[i + size] * (1 - a) + map[i + size + 1] * a) * b) / 65535;
    };
    const height = (x: number, y: number) => read(x, y) * 0.62;
    const out: Dot[] = [];
    const step = 0.0213;
    screen(2, 2, step, (x, y) => {
      const z = height(x, y);
      const n = new Vector3(height(x - 0.02, y) - height(x + 0.02, y), height(x, y - 0.02) - height(x, y + 0.02), 0.04).normalize();
      out.push([x, y, z, step * Math.min(1.05, 0.42 + z * 3.4), n.x, n.y, n.z, z > 0.02 && read(x, y, 1) > 0.5 ? 0 : 1 + Math.min(1, z / 0.42) * 3]);
    });
    const ground = new PlaneGeometry(2, 2, 64, 64);
    const at = ground.getAttribute('position');
    for (let i = 0; i < at.count; i++) at.setZ(i, height(at.getX(i), at.getY(i)) - 0.025);
    return finish(out, { rest: [-0.92, 0], sway: 0.14, solid: [ground] });
  },

  /** Candles in one ink for a rise and another for a fall, with the moving average running through them. */
  candles() {
    const random = seeded(23);
    const out: Dot[] = [];
    const solid: BufferGeometry[] = [];
    const [count, gap, step] = [19, 0.105, 0.0118];
    let price = 0;
    const closes: number[] = [];
    for (let i = 0; i < count; i++) {
      const open = price;
      price += (random() - 0.4) * 0.44 + Math.sin(i / 2.6) * 0.11;
      closes.push(price);
      const x = (i - (count - 1) / 2) * gap;
      const [top, bottom] = [Math.max(open, price), Math.min(open, price)];
      const size = [0.07, Math.max(0.05, top - bottom), 0.07];
      box(out, [x, (top + bottom) / 2, 0], size, step, { size: 1.12, tag: price >= open ? 1 : 2 });
      solid.push(block([x, (top + bottom) / 2, 0], size));
      for (let y = bottom - random() * 0.16, end = top + 0.05 + random() * 0.12; y < end; y += step) {
        if (y < bottom || y > top) out.push([x, y, 0, step * 0.62, 0, 0, 0, 0]);
      }
    }
    const average = closes.map((_, i) => {
      const window = closes.slice(Math.max(0, i - 4), i + 1);
      return window.reduce((a, b) => a + b) / window.length;
    });
    const track = new CatmullRomCurve3(average.map((y, i) => new Vector3((i - (count - 1) / 2) * gap, y - 0.02, 0.13)));
    for (let i = 0; i <= 240; i++) {
      const p = track.getPointAt(i / 240);
      out.push([p.x, p.y, p.z, 0.0165, 0, 0, 0, 3]);
    }
    const floor = Math.min(...out.map((d) => d[1])) - 0.05;
    screen(count * gap + 0.1, 0.62, 0.042, (x, z) => out.push([x, floor, z, 0.0062, 0, 0, 0, 0]));
    return finish(out, { rest: [0.2, -0.52], sway: 0.2, solid });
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
    extrude(out, core, { step, depth: 108, isInk: isDrawn, tag: () => 2, wall: 3 });
    const solid = [
      block([0, 160, 0], [392, 72, 120], 8), block([0, -160, 0], [392, 72, 120], 8),
      block([160, 0, 0], [72, 392, 120], 8), block([-160, 0, 0], [72, 392, 120], 8),
      block([0, 0, 0], [108, 108, 108], 6),
    ];
    return finish(out, { rest: [0.3, -0.58], sway: 0.34, solid });
  },

  /** Wally's logo: the wallet, two cards and the clasp, each in its own ink. */
  async wallet() {
    // The button on the clasp is smaller than two dots, so it is cut a little wider to read as a ring.
    const picture = await photo('/wally.png', 444, (c) => {
      c.globalCompositeOperation = 'destination-out';
      c.arc(340, 284, 12, 0, 7);
      c.fill();
    });
    const out: Dot[] = [];
    extrude(out, picture, { step: 6.2, depth: 52, back: 10, isInk: isDark, wall: 4, tag: (x, y) => (Math.hypot(Math.min(0, x - 97), y + 60) < 54 ? 1 : y < 100 ? 0 : y > 152 + x * 0.62 ? 2 : 3) });
    return finish(out, { rest: [0.14, -0.5], sway: 0.32 });
  },

  invoice() {
    return pages((c) => {
      c.fillStyle = '#f00';
      c.fillRect(48, 52, 92, 44);
      c.fillStyle = '#000';
      lines(c, 340, 52, [112, 80], 12, 28);
      lines(c, 48, 150, [170, 130, 150], 11, 26);
      c.fillRect(48, 268, 404, 10);
      for (let row = 0; row < 5; row++) {
        c.fillRect(48, 306 + row * 40, [168, 132, 186, 120, 150][row], 11);
        c.fillRect(384, 306 + row * 40, 68, 11);
      }
      c.fillRect(48, 512, 404, 10);
      c.fillRect(300, 546, 152, 11);
      c.fillStyle = '#00f';
      c.fillRect(270, 584, 182, 48);
    }, 2, [0.1, -0.5]);
  },

  paper() {
    return pages((c) => {
      c.fillStyle = '#00f';
      lines(c, 70, 58, [360], 18, 34);
      c.fillRect(130, 92, 240, 18);
      c.fillStyle = '#000';
      c.fillRect(170, 138, 160, 10);
      for (const x of [48, 266]) {
        for (let row = 0; row < 20; row++) {
          const figure = x > 200 && row > 5 && row < 12;
          if (!figure) c.fillRect(x, 188 + row * 23, row % 7 === 6 ? 96 : 186, 9);
        }
      }
      c.fillRect(266, 326, 186, 10);
      c.fillRect(266, 436, 186, 10);
      c.fillStyle = '#f00';
      [40, 62, 34, 78, 56].forEach((bar, i) => c.fillRect(278 + i * 35, 430 - bar, 20, bar));
    }, 1, [0.08, 0.46]);
  },

  /** A rosette, as on a certificate: a scalloped disc with a star cut out of it, and two ribbons. */
  seal() {
    const out: Dot[] = [];
    const [w, h, r] = [420, 560, 190];
    const star = Array.from({ length: 10 }, (_, i) => [Math.sin((i * Math.PI) / 5), -Math.cos((i * Math.PI) / 5)].map((v) => v * (i % 2 ? 40 : 96)));
    const picture = raster(w, h, (c) => {
      c.translate(w / 2, r + 10);
      for (const side of [1, -1]) {
        c.beginPath();
        for (const [x, y] of [[8, 120], [128, 90], [168, 352], [98, 306], [38, 356]]) c.lineTo(x * side, y);
        c.fill();
      }
      c.beginPath();
      for (let a = 0; a <= 360; a++) {
        const edge = r * (0.94 + 0.06 * Math.cos((a * Math.PI * 14) / 180));
        c.lineTo(Math.cos((a * Math.PI) / 180) * edge, Math.sin((a * Math.PI) / 180) * edge);
      }
      c.fill();
      c.globalCompositeOperation = 'destination-out';
      c.beginPath();
      for (const [x, y] of star) c.lineTo(x, y);
      c.fill();
    });
    const from = (x: number, y: number) => Math.hypot(x, y - (h / 2 - r - 10));
    extrude(out, picture, { step: 6.6, depth: 64, back: 10, isInk: isDrawn, wall: 3, tag: (x, y) => (from(x, y) > r ? 1 : from(x, y) > 138 ? 2 : 4) });
    return finish(out, { rest: [0.08, -0.4], sway: 0.34 });
  },

  /** The profile picture as a halftone print. Replace public/pfp.png and this follows. */
  async portrait() {
    const { w, h, data } = await photo('/pfp.png', 465);
    const out: Dot[] = [];
    const step = 4.2;
    screen(w, h, step, (x, y) => {
      const i = (Math.min(h - 1, Math.round(h / 2 - y)) * w + Math.min(w - 1, Math.round(x + w / 2))) * 4;
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      const light = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
      // Pale grey is the backdrop of the picture, not the person.
      if (light > 0.9 || (light > 0.78 && r - b < 40)) return;
      const [blue, warm] = [b > 140 && b > r + 40, r - b > 60];
      // Amber and skin differ in how much blue they hold.
      out.push([x, y, 0, step * (blue || warm ? 1 : 1.12 * (1 - light) ** 0.7), 0, 0, 0, blue ? 1 : warm ? (b < 70 ? 4 : 2) : 0]);
    });
    return finish(out, { rest: [0, 0.16], sway: 0.2 });
  },

  /** The Capabl SuperApp as three layers: AI, backend, frontend. */
  layers() {
    const out: Dot[] = [];
    const solid: BufferGeometry[] = [];
    [0.62, 0, -0.62].forEach((y, i) => {
      box(out, [0, y, 0], [1.5, 0.12, 1.5], 0.042, { tag: [1, 3, 4][i], size: 0.95 });
      solid.push(block([0, y, 0], [1.5, 0.12, 1.5]));
    });
    return finish(out, { rest: [0.5, 0.72], sway: 0.16, mode: BAND, solid });
  },

  /** A globe cut into one band per skill group, each as thick as the group is large. */
  sphere() {
    const out: Dot[] = [];
    const step = 0.0375;
    const total = toolkit.reduce((n, g) => n + g.skills.length, 0);
    const edges = toolkit.reduce((list, g) => [...list, list[list.length - 1] + g.skills.length / total], [0]);
    const rows = Math.round(Math.PI / (step * 0.866));
    for (let r = 0; r < rows; r++) {
      const polar = ((r + 0.5) / rows) * Math.PI;
      const down = (1 - Math.cos(polar)) / 2;
      const tag = edges.findIndex((edge) => edge > down) - 1;
      if (edges.some((edge) => edge > 0 && edge < 1 && Math.abs(edge - down) < 0.012)) continue;
      const count = Math.max(1, Math.round((2 * Math.PI * Math.sin(polar)) / step));
      for (let k = 0; k < count; k++) {
        const angle = ((k + (r % 2) / 2) / count) * Math.PI * 2;
        const n = [Math.sin(polar) * Math.cos(angle), Math.cos(polar), Math.sin(polar) * Math.sin(angle)];
        out.push([n[0], n[1], n[2], step, n[0], n[1], n[2], tag]);
      }
    }
    return finish(out, { rest: [0.28, 0], sway: 0.5, mode: BAND });
  },

  /** An @, set in the site's own typeface. */
  async at() {
    await document.fonts.ready;
    const family = getComputedStyle(document.body).fontFamily;
    const picture = raster(520, 560, (c) => {
      c.font = `600 500px ${family}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('@', 260, 260);
    });
    const out: Dot[] = [];
    extrude(out, picture, { step: 7.6, depth: 86, isInk: isDrawn });
    return finish(out, { rest: [0.06, -0.42], sway: 0.34 });
  },
};

const ready = new Map<ShapeName, Shape>();
const waiting = new Set<ShapeName>();

/** Returns the shape if it exists yet. If not, starts building it. */
export function shape(name: ShapeName): Shape | undefined {
  if (!ready.has(name) && !waiting.has(name)) {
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
