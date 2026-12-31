import {
  BufferAttribute, BufferGeometry, Color, Group, Mesh, PerspectiveCamera, PlaneGeometry, Points, Scene, ShaderMaterial,
  Vector2, Vector3, Vector4, WebGLRenderer,
} from 'three';
import type { ShapeName } from '@/content/site';
import { body as inside, fragment, TRAIL, vertex, wall } from './shaders';
import { COUNT, shape, type Shape } from './shapes';

export { prepare } from './shapes';

/**
 * A sculpture of 10,240 beads on a stage of its own. The canvas covers the whole panel, so beads can fly past the
 * sculpture without being cut off, and `seat` is the element inside the panel where the sculpture stands.
 */

const FOV = 28;
const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
/** Moves towards a target at the same speed at any frame rate. */
const settle = (from: number, to: number, speed: number, dt: number) => mix(to, from, Math.exp(-speed * dt));

const colour = (hex: string, strength = 1) => new Vector3().setFromColor(new Color(hex)).multiplyScalar(strength);

/** The beads are pearl. What gives them colour is the light: a white lamp in front, indigo on the left, coral on the right. */
const looks = {
  plum: {
    inks: ['#fffdfb', '#ff8f5e', '#6d56ff', '#33203f'],
    key: colour('#fff3ea', 1.2), left: colour('#5236f5', 1.7), right: colour('#ff6a38', 1.05), sky: colour('#8d80e8', 0.34), ground: colour('#2a1450', 0.6),
    core: colour('#140b1a'), near: colour('#33203f'), far: colour('#180e1e'),
  },
  indigo: {
    inks: ['#ffffff', '#ffb59a', '#a99aff', '#4a30c8'],
    key: colour('#fff6f0', 1.5), left: colour('#a99aff', 0.45), right: colour('#ff8a57', 1), sky: colour('#e6e1ff', 0.7), ground: colour('#5a41dc', 0.62),
    core: colour('#2c1a9a'), near: colour('#5a41ee'), far: colour('#4b31e3'),
  },
};
export type Look = keyof typeof looks;

export function open(canvas: HTMLCanvasElement, seat: HTMLElement, look: Look, still: boolean) {
  const { inks, key, left, right, sky, ground, core, near, far } = looks[look];
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  const camera = new PerspectiveCamera(FOV, 1, 10, 20000);
  const scene = new Scene();
  const group = new Group();
  scene.add(group);

  const uniforms = {
    uMorph: { value: 0 }, uShow: { value: 0 }, uTime: { value: 0 }, uPixels: { value: 1 }, uFocal: { value: 1 }, uBurst: { value: 0 },
    uInks: { value: inks.map((hex) => colour(hex)) },
    uKey: { value: key }, uLeft: { value: left }, uRight: { value: right }, uSky: { value: sky }, uGround: { value: ground },
    uCore: { value: core }, uLamp: { value: new Vector3() },
    /** How much of the body is there: it comes in only when all beads are in place. */
    uFilled: { value: 0 },
    uBands: { value: new Float32Array(8) },
    uTrail: { value: Array.from({ length: TRAIL }, () => new Vector3()) },
  };
  const geometry = new BufferGeometry();
  geometry.setAttribute('aSeed', new BufferAttribute(new Float32Array(COUNT).map((_, i) => (i * 0.61803398875) % 1), 1));
  geometry.setDrawRange(0, COUNT);
  const beads = new Points(geometry, new ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, alphaToCoverage: true }));
  const body = new Mesh(new BufferGeometry(), new ShaderMaterial({ uniforms, vertexShader: inside.vertex, fragmentShader: inside.fragment, alphaToCoverage: true }));
  beads.frustumCulled = body.frustumCulled = false;
  group.add(body, beads);

  const pool = { uPool: { value: new Vector4() }, uSize: { value: new Vector2() }, uNear: { value: near }, uFar: { value: far } };
  const back = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ uniforms: pool, vertexShader: wall.vertex, fragmentShader: wall.fragment, depthWrite: false, depthTest: false }));
  back.frustumCulled = false;
  back.renderOrder = -1;
  scene.add(back);

  // Where the sculpture stands, in pixels from the middle of the canvas.
  let [width, height] = [0, 0];
  const place = { x: 0, y: 0, w: 1, h: 1 };
  const measure = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(6e6 / (width * height))));
    renderer.setSize(width, height, false);
    // One unit is one CSS pixel at the depth of the page.
    uniforms.uFocal.value = height / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.position.z = uniforms.uFocal.value;
    pool.uSize.value.set(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const [all, box] = [canvas.getBoundingClientRect(), seat.getBoundingClientRect()];
    Object.assign(place, { x: box.x - all.x + box.width / 2 - width / 2, y: height / 2 - (box.y - all.y) - box.height / 2, w: box.width, h: box.height });
    if (still) draw(0);
  };
  const sizes = new ResizeObserver(measure);

  // What it shows: `from` turns into `to`. Another request waits in `next` until the beads have landed.
  let from: Shape | undefined;
  let to: Shape | undefined;
  let next: ShapeName | undefined;
  let morph = 1;
  const bind = (a: Shape, b: Shape) => {
    geometry.setAttribute('aDotsA', a.dots);
    geometry.setAttribute('aDotsB', b.dots);
    geometry.setAttribute('aNormalsA', a.normals);
    geometry.setAttribute('aNormalsB', b.normals);
    geometry.setAttribute('aShadeA', a.shade);
    geometry.setAttribute('aShadeB', b.shade);
  };
  /** Takes the next shape as soon as it is built and the last one is complete. */
  const advance = () => {
    const wanted = next && morph === 1 ? shape(next) : undefined;
    if (!wanted) return;
    next = undefined;
    from = to ?? wanted;
    to = wanted;
    morph = still || from === to ? 1 : 0;
    bind(from, to);
  };

  let time = 0;
  /** Seconds since it first came into view, and since the last click. */
  let age = 0;
  let burst = 9;
  let lit: number[] = [];

  const pointer = { x: 0, y: 0, lastX: 0, lastY: 0, seen: false, step: 0, time: 0 };
  /** How far it is turned away from its best side, and how fast it is turning, in radians per second. */
  const spin = { x: 0, y: 0, vx: 0, vy: 0, held: false, moved: 0 };
  let scrolled = scrollY;
  const lean = { x: 0, y: 0 };

  function draw(dt: number) {
    advance();
    if (!from || !to || !width) return;
    time += dt;
    age += dt;
    burst += dt;
    // A shape that is wanted already hurries the one before it.
    if (morph < 1) morph = Math.min(1, morph + (dt / 1.25) * (next ? 2.5 : 1));

    const arrived = still ? 1 : 1 - (1 - clamp(age / 1.9)) ** 4;
    const thrown = burst < 0.16 ? 1 - (1 - burst / 0.16) ** 3 : ease(1 - clamp((burst - 0.16) / 1.4));
    uniforms.uTime.value = time;
    uniforms.uMorph.value = morph;
    uniforms.uShow.value = still ? 1 : ease(clamp(age / 0.7));
    uniforms.uBurst.value = Math.max(thrown, (1 - arrived) * 1.35);
    uniforms.uBands.value.forEach((v, i, all) => (all[i] = still ? Number(lit.includes(i)) : settle(v, lit.includes(i) ? 1 : 0, 8, dt)));

    const m = ease(morph);
    const scale = Math.min(place.w / mix(from.size[0], to.size[0], m), place.h / mix(from.size[1], to.size[1], m));
    uniforms.uPixels.value = scale * renderer.getPixelRatio();

    // The pointer, measured from the middle of the canvas.
    const box = canvas.getBoundingClientRect();
    const [px, py] = pointer.seen ? [pointer.x - box.x - width / 2, height / 2 - (pointer.y - box.y)] : [place.x, place.y];
    if (!still && pointer.seen && Math.hypot(px - pointer.lastX, py - pointer.lastY) > 12) {
      Object.assign(pointer, { lastX: px, lastY: py });
      uniforms.uTrail.value[pointer.step++ % TRAIL].set(px, py, 1);
    }
    for (const point of uniforms.uTrail.value) point.z *= Math.exp(-2 * dt);
    const reach = Math.max(place.w, place.h);
    lean.x = settle(lean.x, clamp((px - place.x) / reach, -1), 3, dt);
    lean.y = settle(lean.y, clamp((py - place.y) / reach, -1), 3, dt);
    uniforms.uLamp.value.set(place.x + (0.62 + lean.x * 0.9) * place.w, place.y + (0.6 + lean.y * 0.7) * place.h, place.h * 1.2 - uniforms.uFocal.value);

    pool.uPool.value.set(place.x + (0.1 + lean.x * 0.25) * place.w, place.y + (0.08 + lean.y * 0.2) * place.h, reach * 0.95, reach * 0.8);

    if (!spin.held) {
      // Scrolling the page gives it a push.
      spin.vy += clamp((scrollY - scrolled) * 0.0014, -0.3, 0.3);
      spin.y += spin.vy * dt;
      spin.x += spin.vx * dt;
      // Back to its best side, by the shortest way round.
      const turn = Math.PI * 2;
      spin.y = settle(spin.y, Math.round(spin.y / turn) * turn, 0.9, dt);
      spin.x = settle(spin.x, 0, 1.4, dt);
    }
    scrolled = scrollY;
    const slow = Math.exp(-(spin.held ? 9 : 2.6) * dt);
    spin.vy *= slow;
    spin.vx *= slow;

    const sway = still ? 0 : mix(from.sway, to.sway, m);
    const round = still ? 0 : time * mix(from.round, to.round, m);
    group.rotation.x = mix(from.rest[0], to.rest[0], m) + spin.x - lean.y * 0.12 + Math.sin(time * 0.43) * sway * 0.25;
    group.rotation.y = mix(from.rest[1], to.rest[1], m) + spin.y + round + lean.x * 0.2 + Math.sin(time * 0.36) * sway;
    group.position.set(place.x, place.y, 0);
    group.scale.setScalar(scale);

    const solid = morph === 1 && uniforms.uBurst.value < 0.01 ? to.solid : undefined;
    uniforms.uFilled.value = solid ? (still ? 1 : settle(uniforms.uFilled.value, 1, 5, dt)) : 0;
    body.visible = !!solid;
    if (solid) body.geometry = solid;
    renderer.render(scene, camera);
  }

  // Runs only while it can be seen.
  let request = 0;
  let last = 0;
  const frame = (now: number) => {
    request = requestAnimationFrame(frame);
    draw(clamp((now - last) / 1000, 0.001, 0.05));
    last = now;
  };
  const sight = new IntersectionObserver(([{ isIntersecting }]) => {
    cancelAnimationFrame(request);
    if (!isIntersecting) return;
    last = performance.now();
    scrolled = scrollY;
    if (still) draw(0);
    else request = requestAnimationFrame(frame);
  });

  const onMove = (e: PointerEvent) => {
    // Not movementX: older phones do not have it.
    const [dx, dy, dt] = [e.clientX - pointer.x, e.clientY - pointer.y, Math.max(4, e.timeStamp - pointer.time) / 1000];
    Object.assign(pointer, { x: e.clientX, y: e.clientY, time: e.timeStamp, seen: true });
    if (!spin.held) return;
    spin.moved += Math.abs(dx) + Math.abs(dy);
    spin.y += dx * 0.007;
    spin.x = clamp(spin.x + dy * 0.004, -0.9, 0.9);
    // Let go in the middle of a move, it keeps turning.
    spin.vy = clamp(mix(spin.vy, (dx * 0.007) / dt, 0.4), -14, 14);
    spin.vx = clamp(mix(spin.vx, (dy * 0.004) / dt, 0.4), -3, 3);
    if (still) draw(0);
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    Object.assign(spin, { held: true, moved: 0 });
    Object.assign(pointer, { x: e.clientX, y: e.clientY, time: e.timeStamp });
    document.documentElement.dataset.turning = '';
  };
  const onUp = (e: PointerEvent) => {
    if (!spin.held) return;
    // A click, not a drag: the shape bursts.
    if (spin.moved < 6 && e.type === 'pointerup' && !still) burst = 0;
    spin.held = false;
    delete document.documentElement.dataset.turning;
  };
  addEventListener('pointermove', onMove, { passive: true });
  seat.addEventListener('pointerdown', onDown);
  addEventListener('pointerup', onUp);
  addEventListener('pointercancel', onUp);
  sizes.observe(canvas);
  sizes.observe(seat);
  sight.observe(canvas);

  return {
    show(name: ShapeName) {
      next = name;
      // Built in the background. Without motion nothing else would draw it when it is done.
      if (still) (function wait() { if (shape(name)) draw(0); else setTimeout(wait, 60); })();
    },
    light(bands: number[]) {
      lit = bands;
      if (still) draw(0);
    },
    stop() {
      cancelAnimationFrame(request);
      sizes.disconnect();
      sight.disconnect();
      removeEventListener('pointermove', onMove);
      seat.removeEventListener('pointerdown', onDown);
      removeEventListener('pointerup', onUp);
      removeEventListener('pointercancel', onUp);
      renderer.dispose();
      // A browser allows only so many pictures of this kind at once, and would keep this one for a while.
      renderer.forceContextLoss();
    },
  };
}
