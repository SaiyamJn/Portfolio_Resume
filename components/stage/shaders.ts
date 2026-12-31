/** How many recent pointer positions still push beads aside. */
export const TRAIL = 12;
/** How far around the pointer beads make way, in square pixels. */
const REACH = '5200.0';
/** How many materials a shape may use, see `looks` in engine.ts. */
export const INKS = 4;

export const vertex = /* glsl */ `
#define PI 3.14159265
uniform float uMorph, uShow, uTime, uPixels, uFocal, uBurst;
uniform vec3 uInks[${INKS}];
uniform float uBands[8];
uniform vec3 uTrail[${TRAIL}];
attribute vec4 aDotsA, aDotsB, aNormalsA, aNormalsB;
attribute float aShadeA, aShadeB, aSeed;
varying vec3 vInk, vNormal, vView;
varying float vSize, vShade;

void main() {
  // Each bead leaves a little earlier or later than its neighbours.
  float m = smoothstep(aSeed * 0.45, aSeed * 0.45 + 0.55, uMorph);
  float fly = sin(m * PI);

  // A band that is chosen stands out from the body, and turns coral.
  float on = mix(uBands[int(aNormalsA.w * 0.1 + 0.01)], uBands[int(aNormalsB.w * 0.1 + 0.01)], m);
  vec3 p = mix(aDotsA.xyz, aDotsB.xyz, m);
  p *= vec3(1.0 + 0.1 * on, 1.0, 1.0 + 0.1 * on);

  vec3 q = p * 2.4 + aSeed * 1.6;
  vec3 drift = vec3(
    sin(q.y * 1.3 + uTime * 0.5) + cos(q.z),
    sin(q.z * 1.2 + 1.3) + cos(q.x * 1.4 + uTime * 0.4),
    sin(q.x + 2.1) + cos(q.y * 1.1));
  p += fly * 0.3 * drift;
  // A click breaks the shape: beads fly out, each to its own distance, and come back.
  p += uBurst * (normalize(p + 1e-4) * (0.12 + aSeed * 0.95) + drift * 0.18);

  vec4 view = modelViewMatrix * vec4(p, 1.0);

  // Beads make way for the pointer, and close again behind it.
  vec2 onScreen = view.xy * uFocal / -view.z;
  vec2 push = vec2(0.0);
  float near = 0.0;
  for (int i = 0; i < ${TRAIL}; i++) {
    vec2 away = onScreen - uTrail[i].xy;
    float w = uTrail[i].z * exp(-dot(away, away) / ${REACH});
    near += w;
    push += away * w;
  }
  near = min(near, 1.0);
  view.xy += push * 0.3 / max(1.0, near);
  view.z += near * 54.0;

  vec3 normal = mix(aNormalsA.xyz, aNormalsB.xyz, m);
  vNormal = normalize(normalMatrix * normal + 1e-6);
  // In the air a bead has no neighbours to shade it.
  float loose = max(fly, min(1.0, uBurst * 1.5));
  vShade = mix(mix(aShadeA, aShadeB, m), 1.0, loose);
  vInk = mix(uInks[int(mod(aNormalsA.w, 10.0))], uInks[int(mod(aNormalsB.w, 10.0))], m);
  vInk = mix(vInk, uInks[1], on);
  vView = view.xyz;

  float size = mix(aDotsA.w, aDotsB.w, m) * (1.0 - loose * 0.35) * uShow;
  vSize = size * uPixels * uFocal / -view.z;
  gl_PointSize = vSize + 1.0;
  gl_Position = vSize < 0.6 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * view;
}
`;

/** Each point is drawn as a small ball, under three lights: a white lamp in front, and one glow on either side. */
export const fragment = /* glsl */ `
uniform vec3 uLamp, uKey, uLeft, uRight, uSky, uGround;
varying vec3 vInk, vNormal, vView;
varying float vSize, vShade;

void main() {
  vec2 q = (gl_PointCoord - 0.5) * 2.0 * (vSize + 1.0) / vSize;
  float r = dot(q, q);
  float soft = fwidth(r);
  float alpha = 1.0 - smoothstep(1.0 - soft, 1.0 + soft, r);
  if (alpha < 0.02) discard;

  // The ball's own surface, leaning towards that of the whole shape, so the shape reads first and the bead second.
  vec3 ball = vec3(q.x, -q.y, sqrt(max(0.0, 1.0 - r)));
  vec3 n = normalize(mix(ball, vNormal, 0.62));
  vec3 eye = normalize(-vView);
  vec3 lamp = normalize(uLamp - vView);

  float key = max(0.0, (dot(n, lamp) + 0.16) / 1.16);
  float edge = pow(1.0 - max(0.0, dot(mix(ball, vNormal, 0.8), eye)), 2.4);
  // The glows come from behind, and follow the lamp a little.
  float left = max(0.0, dot(n, vec3(-0.86, 0.1, 0.2)));
  float right = max(0.0, dot(n, vec3(0.62, -0.72, 0.12)));
  float gap = mix(0.36, 1.0, ball.z);

  vec3 colour = vInk * (mix(uGround, uSky, n.y * 0.5 + 0.5) * gap * vShade + uKey * key * key * mix(0.55, 1.0, vShade));
  vec3 glow = uLeft * (left * left * 1.1 + edge * left * 1.4) + uRight * (right * right * 1.1 + edge * right * 1.4);
  colour += glow * gap * mix(0.35, 1.0, vShade) * (0.3 + 0.7 * vInk);
  // The shine sits on every single bead.
  colour += uKey * pow(max(0.0, dot(normalize(mix(ball, vNormal, 0.12)), normalize(lamp + eye))), 70.0) * 0.55 * vShade;
  colour /= 1.0 + max(colour.r, max(colour.g, colour.b)) * 0.16;

  gl_FragColor = vec4(colour, alpha);
  #include <colorspace_fragment>
}
`;

/** The body inside, seen only as the dark between the beads. Where the pointer pushes them aside it opens too. */
export const body = {
  vertex: /* glsl */ `
varying vec3 vView;
void main() {
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vView = view.xyz;
  gl_Position = projectionMatrix * view;
}
`,
  fragment: /* glsl */ `
uniform vec3 uCore, uTrail[${TRAIL}];
uniform float uFocal, uFilled;
varying vec3 vView;
void main() {
  vec2 onScreen = vView.xy * uFocal / -vView.z;
  float near = 0.0;
  for (int i = 0; i < ${TRAIL}; i++) {
    vec2 away = onScreen - uTrail[i].xy;
    near += uTrail[i].z * exp(-dot(away, away) / ${REACH});
  }
  gl_FragColor = vec4(uCore, uFilled * (1.0 - smoothstep(0.03, 0.12, near)));
  #include <colorspace_fragment>
}
`,
};

/** The wall behind the sculpture: a pool of light where the lamp points, dithered so that the dark shows no rings. */
export const wall = {
  vertex: /* glsl */ `
varying vec2 vAt;
void main() {
  vAt = position.xy;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`,
  fragment: /* glsl */ `
uniform vec4 uPool;
uniform vec3 uNear, uFar;
uniform vec2 uSize;
varying vec2 vAt;
void main() {
  vec2 d = (vAt * uSize * 0.5 - uPool.xy) / uPool.zw;
  float light = exp(-dot(d, d) * 1.6);
  gl_FragColor = vec4(mix(uFar, uNear, light), 1.0);
  #include <colorspace_fragment>
  float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  gl_FragColor.rgb += (noise - 0.5) / 255.0;
}
`,
};
