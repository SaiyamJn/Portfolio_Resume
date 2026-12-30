import {
  BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Points, Scene,
  ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three';
import type { ShapeName } from '@/content/site';
import { BAND, COUNT, prepare, shape, type Shape } from './shapes';
import { fragment, INKS, TRAIL, vertex } from './shaders';

/**
 * One field of dots for the whole site. Elements with `data-shape` say what it should form and where:
 * the dots sit on the element nearest the middle of the window, and turn into the next one as you scroll.
 */

const FOV = 28;
const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
/** Moves towards a target at the same speed at any frame rate. */
const settle = (from: number, to: number, speed: number, dt: number) => mix(to, from, Math.exp(-speed * dt));

type Place = { x: number; y: number; scale: number };

export function start(canvas: HTMLCanvasElement, still: boolean) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  const camera = new PerspectiveCamera(FOV, 1, 10, 20000);
  const scene = new Scene();
  const group = new Group();
  scene.add(group);

  const geometry = new BufferGeometry();
  const seeds = new Float32Array(COUNT).map((_, i) => (i * 0.61803398875) % 1);
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 1));
  geometry.setDrawRange(0, COUNT);

  const uniforms = {
    uMorph: { value: 0 }, uShow: { value: 1 }, uTime: { value: 0 }, uPixels: { value: 1 }, uFocal: { value: 1 },
    uFlow: { value: 0 }, uEdge: { value: 0 }, uBurst: { value: 0 },
    uMode: { value: new Vector2() },
    /** The colours of two sheets, the upper one first, and whether their inks are lighter than the sheet. */
    uInks: { value: Array.from({ length: INKS * 2 }, () => new Vector3()) },
    uDark: { value: new Vector2() },
    uBands: { value: new Float32Array(8) },
    uLight: { value: new Vector3(-0.4, 0.6, 0.7).normalize() },
    uTrail: { value: Array.from({ length: TRAIL }, () => new Vector3()) },
  };
  const points = new Points(geometry, new ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false }));
  points.frustumCulled = false;
  const solid = new Mesh(new BufferGeometry(), new MeshBasicMaterial({ colorWrite: false }));
  solid.frustumCulled = false;
  solid.renderOrder = -1;
  group.add(solid, points);

  let width = 0;
  let height = 0;
  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    // One unit is one CSS pixel at the depth of the page.
    uniforms.uFocal.value = height / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.position.z = uniforms.uFocal.value;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const watcher = new ResizeObserver(resize);
  watcher.observe(canvas);
  resize();

  /** The sheet of colour an element is printed on, read once per page. */
  type Sheet = { el: Element; inks: number[][]; dark: number };
  const sheets = new Map<Element, Sheet>();
  const sheetOf = (anchor: Element) => {
    const el = anchor.closest('[data-ground]')!;
    let sheet = sheets.get(el);
    if (!sheet) {
      const style = getComputedStyle(el);
      const inks = (style.getPropertyValue('--inks').match(/[\da-f]{6}/gi) ?? []).map((hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
      const green = Number(style.getPropertyValue('--bg').match(/[\d.]+/g)?.[1]) / 255;
      sheets.set(el, (sheet = { el, inks, dark: inks[0][1] > green ? 1 : 0 }));
    }
    return sheet;
  };

  let shown: [Shape, Shape] | undefined;
  const bind = (a: Shape, b: Shape) => {
    if (shown?.[0] === a && shown[1] === b) return;
    shown = [a, b];
    geometry.setAttribute('aDotsA', a.dots);
    geometry.setAttribute('aDotsB', b.dots);
    geometry.setAttribute('aNormalsA', a.normals);
    geometry.setAttribute('aNormalsB', b.normals);
    uniforms.uMode.value.set(a.mode, b.mode);
  };

  // The pointer: turns the light, leaves ink, and spins a shape when dragged.
  const pointer = { x: 0, y: 0, lastX: 0, lastY: 0, next: 0 };
  const spin = { x: 0, y: 0, vx: 0, vy: 0, held: false, moved: 0 };
  const onMove = (e: PointerEvent) => {
    // Not movementX: older phones do not have it.
    const [dx, dy] = [e.clientX - pointer.x, e.clientY - pointer.y];
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    if (spin.held) {
      spin.moved += Math.abs(dx) + Math.abs(dy);
      spin.vy = dx * 0.007;
      spin.vx = dy * 0.004;
      spin.y += spin.vy;
      spin.x = clamp(spin.x + spin.vx, -0.9, 0.9);
    }
    if (still || Math.hypot(pointer.x - pointer.lastX, pointer.y - pointer.lastY) < 16) return;
    pointer.lastX = pointer.x;
    pointer.lastY = pointer.y;
    uniforms.uTrail.value[pointer.next++ % TRAIL].set(pointer.x - width / 2, height / 2 - pointer.y, 1);
  };
  const onDown = (e: PointerEvent) => {
    if (e.button === 0 && (e.target as Element).closest?.('[data-shape]:not([data-shape="none"])')) {
      spin.held = true;
      spin.moved = 0;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      document.documentElement.dataset.turning = '';
    }
  };
  const onUp = (e: PointerEvent) => {
    // A click, not a drag: the shape bursts.
    if (spin.held && spin.moved < 6 && e.type === 'pointerup' && !still) burst = 0;
    spin.held = false;
    delete document.documentElement.dataset.turning;
  };
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerdown', onDown);
  addEventListener('pointerup', onUp);
  addEventListener('pointercancel', onUp);

  let anchors: HTMLElement[] = [];
  const nameOf = (el: HTMLElement) => el.dataset.shape as ShapeName;

  /** What is on screen now, and a jump that is still under way: the opening, or a change of page. */
  let current: { shape: Shape; place: Place } | undefined;
  let jump: { shape: Shape; place: Place; t: number } | undefined;
  let prepared = false;
  /** Seconds since a shape was last clicked. */
  let burst = 9;

  /** Call when the page or a shape on it changes. The dots travel from where they are to the shape now in view. */
  const refresh = () => {
    anchors = [...document.querySelectorAll<HTMLElement>('[data-shape]')];
    sheets.clear();
    if (current && !still) jump = { ...current, t: 0 };
    prepared = false;
  };
  refresh();

  /** As large as fits, with a little room to turn. */
  const placeOf = (box: DOMRect, { size }: Shape): Place => ({
    x: box.x + box.width / 2 - width / 2,
    y: height / 2 - box.y - box.height / 2,
    scale: Math.min(box.width / size[0], box.height / size[1]) * 0.92,
  });

  let last = performance.now();
  let clear = false;
  let request = 0;
  const frame = (now: number) => {
    request = requestAnimationFrame(frame);
    const passed = (now - last) / 1000;
    const dt = clamp(passed, 0.001, 0.05);
    last = now;

    const boxes = anchors.map((el) => ({ el, box: el.getBoundingClientRect() })).filter(({ box }) => box.width > 0);
    if (!boxes.length || !width) return;

    // Which two shapes are we between, and how far?
    const narrow = width < 900;
    let i = 0;
    let m = 0;
    for (; i < boxes.length - 1; i++) {
      const [a, b] = [boxes[i].box, boxes[i + 1].box];
      const [ya, yb] = [a.y + a.height / 2, b.y + b.height / 2];
      // In one column a shape has the width to itself, so it can stay until it is nearly off screen.
      const range = clamp((yb - ya - (narrow ? 0.62 : 0.42) * height) / 2, 0.12 * height, 0.35 * height);
      m = clamp((0.51 * height - (ya + yb) / 2) / (2 * range) + 0.5);
      if (m < 1) break;
    }
    if (i === boxes.length - 1) m = 0;
    if (still) m = Math.round(m);
    const [from, to] = [boxes[i], boxes[Math.min(i + 1, boxes.length - 1)]];
    let a = shape(nameOf(from.el));
    let b = m > 0 ? (shape(nameOf(to.el)) ?? a) : a;
    if (!a || !b) return;

    const [pa, pb] = [placeOf(from.box, a), placeOf(to.box, b)];
    const nearest = m < 0.5 ? from.el : to.el;
    // The dots fly there, unless the way leads over text: on a narrow screen, past a heading, to the other side
    // of the page, or past a long stretch of it. Then they dissolve where they are and gather again at the other end.
    const over = narrow || 'quiet' in to.el.dataset ? 1 : clamp(Math.max(Math.abs(pa.x - pb.x) / (0.25 * width), ((pa.y - pb.y) / height - 1.6) / 0.4));
    let show = 1 - over * ease(clamp(Math.min(m, 1 - m) / 0.36));
    const e = over < 1 ? ease(m) : Math.round(m);
    let place: Place = { x: mix(pa.x, pb.x, e), y: mix(pa.y, pb.y, e), scale: mix(pa.scale, pb.scale, e) };

    if (!current && !jump && !still) {
      const sheet = shape('sheet');
      if (!sheet) return;
      jump = { shape: sheet, place: { x: 0, y: 0, scale: height / 2 }, t: 0 };
    }
    if (jump) {
      // Real time, so a slow machine shows fewer frames, not a longer wait.
      jump.t += Math.min(passed, 0.3) / 1.5;
      if (jump.t >= 1) jump = undefined;
      else {
        const landing = m < 0.5 ? a : b;
        const t = ease(jump.t);
        place = { x: mix(jump.place.x, place.x, t), y: mix(jump.place.y, place.y, t), scale: mix(jump.place.scale, place.scale, t) };
        a = jump.shape;
        b = landing;
        m = jump.shape === landing ? 0 : jump.t;
        show = 1;
      }
    }
    if (!jump) {
      current = { shape: m < 0.5 ? a : b, place };
      if (!prepared) prepare(anchors.map(nameOf));
      prepared = true;
    }

    // Nothing to draw while only text is on screen.
    const visible = place.y + place.scale * 1.5 > -height / 2 && place.y - place.scale * 1.5 < height / 2;
    if (!visible) {
      if (!clear) renderer.clear();
      clear = true;
      return;
    }
    clear = false;
    canvas.dataset.live = '';

    bind(a, b);
    if (!still) uniforms.uTime.value += dt;
    const time = uniforms.uTime.value;
    uniforms.uMorph.value = m;
    uniforms.uShow.value = show;
    uniforms.uFlow.value = (time * 0.07) % 1;
    burst += dt;
    uniforms.uBurst.value = burst < 0.16 ? 1 - (1 - burst / 0.16) ** 3 : ease(1 - clamp((burst - 0.16) / 1.3));
    uniforms.uPixels.value = place.scale * renderer.getPixelRatio();

    const [upper, lower] = [sheetOf(from.el), sheetOf(to.el)];
    [upper, lower].forEach(({ inks }, side) => inks.forEach((ink, k) => uniforms.uInks.value[side * INKS + k].fromArray(ink)));
    uniforms.uDark.value.set(upper.dark, lower.dark);
    uniforms.uEdge.value = height / 2 - lower.el.getBoundingClientRect().top;

    // A band is chosen by the element, or they take turns.
    const { mode, bands } = m < 0.5 ? a : b;
    const chosen = nearest.dataset.band ?? String(bands[Math.floor(time / 1.8) % bands.length]);
    if (mode === BAND) {
      uniforms.uBands.value.forEach((v, k, all) => (all[k] = settle(v, chosen.split(',').includes(String(k)) ? 1 : 0, 7, dt)));
    }
    for (const point of uniforms.uTrail.value) point.z *= Math.exp(-1.7 * dt);

    const px = pointer.x || pointer.y ? (pointer.x / width) * 2 - 1 : 0;
    const py = pointer.x || pointer.y ? 1 - (pointer.y / height) * 2 : 0;
    const light = uniforms.uLight.value;
    light.set(settle(light.x, px * 0.9 - 0.25, 4, dt), settle(light.y, py * 0.7 + 0.35, 4, dt), 0.72).normalize();

    if (spin.held) {
      // Held still, it stays where it is let go.
      spin.vy = settle(spin.vy, 0, 9, dt);
      spin.vx = settle(spin.vx, 0, 9, dt);
    } else {
      spin.y += spin.vy;
      spin.x += spin.vx;
      spin.vy = settle(spin.vy, 0, 2.6, dt);
      spin.vx = settle(spin.vx, 0, 2.6, dt);
      // Come to rest facing the reader, by the shortest way round.
      const turn = Math.PI * 2;
      spin.y = settle(spin.y, Math.round(spin.y / turn) * turn, 0.9, dt);
      spin.x = settle(spin.x, 0, 1.4, dt);
    }
    const sway = still ? 0 : mix(a.sway, b.sway, m);
    group.rotation.x = mix(a.rest[0], b.rest[0], m) + spin.x - py * 0.1 + Math.sin(time * 0.43) * sway * 0.25;
    group.rotation.y = mix(a.rest[1], b.rest[1], m) + spin.y + px * 0.16 + Math.sin(time * 0.36) * sway;
    group.position.set(place.x, place.y, 0);
    group.scale.setScalar(place.scale);

    const resting = m < 0.01 ? a : m > 0.99 ? b : undefined;
    solid.visible = !!resting?.solid;
    if (resting?.solid) solid.geometry = resting.solid;
    renderer.render(scene, camera);
  };
  request = requestAnimationFrame(frame);

  return {
    refresh,
    stop() {
      cancelAnimationFrame(request);
      watcher.disconnect();
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerdown', onDown);
      removeEventListener('pointerup', onUp);
      removeEventListener('pointercancel', onUp);
      renderer.dispose();
    },
  };
}
