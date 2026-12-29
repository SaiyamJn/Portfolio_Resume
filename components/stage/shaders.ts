/** How many recent pointer positions leave ink behind. */
export const TRAIL = 14;
/** How many colours a ground gives its dots: --inks in app/globals.css. */
export const INKS = 6;

export const vertex = /* glsl */ `
#define PI 3.14159265
uniform float uMorph, uShow, uTime, uPixels, uFocal, uFlow, uEdge, uBurst;
uniform vec2 uMode, uDark;
uniform float uBands[8];
uniform vec3 uLight, uInks[${INKS * 2}];
uniform vec3 uTrail[${TRAIL}];
attribute vec4 aDotsA, aDotsB, aNormalsA, aNormalsB;
attribute float aSeed;
varying vec3 vInk;
varying float vAlpha, vSize;

/**
 * Which ink a dot takes, rounded down later. Between two inks, some dots take one and some the other, so every dot
 * stays a pure colour. A flow runs through all inks but the first, and brings its own pattern for the mixing.
 */
float tone(float mode, float tag) {
  if (mode < 0.5 || mode > 1.5) return tag + aSeed;
  float t = fract(floor(tag) / 4096.0 - uFlow) * ${INKS - 1}.0;
  return 1.0 + floor(t) + smoothstep(0.35, 1.0, fract(t)) + fract(tag);
}

float lift(float mode, float tag) {
  return mode < 1.5 ? 0.0 : uBands[int(tag + 0.5)];
}

void main() {
  // Each dot leaves a little earlier or later than its neighbours.
  float m = smoothstep(aSeed * 0.4, aSeed * 0.4 + 0.6, uMorph);
  float fly = sin(m * PI);

  vec2 on = vec2(lift(uMode.x, aNormalsA.w), lift(uMode.y, aNormalsB.w));
  vec3 a = aDotsA.xyz * vec3(1.0 + 0.09 * on.x, 1.0, 1.0 + 0.09 * on.x);
  vec3 b = aDotsB.xyz * vec3(1.0 + 0.09 * on.y, 1.0, 1.0 + 0.09 * on.y);
  vec3 p = mix(a, b, m);
  vec3 q = p * 2.4 + aSeed * 1.6;
  vec3 drift = vec3(
    sin(q.y * 1.3 + uTime * 0.5) + cos(q.z),
    sin(q.z * 1.2 + 1.3) + cos(q.x * 1.4 + uTime * 0.4),
    sin(q.x + 2.1) + cos(q.y * 1.1));
  p += fly * 0.34 * drift;
  // A click breaks the shape: dots fly out, each to its own distance, and come back.
  p += uBurst * (normalize(p + 1e-4) * (0.15 + aSeed * 0.9) + drift * 0.16);

  vec4 view = modelViewMatrix * vec4(p, 1.0);

  // The pointer leaves ink: dots near its path swell, rise and move on to other colours.
  vec2 onScreen = view.xy * uFocal / -view.z;
  float ink = 0.0;
  vec2 push = vec2(0.0);
  for (int i = 0; i < ${TRAIL}; i++) {
    vec2 away = onScreen - uTrail[i].xy;
    float w = uTrail[i].z * exp(-dot(away, away) / 6400.0);
    ink += w;
    push += away * w * 0.12;
  }
  ink = min(ink, 1.0);
  view.xy += push * min(1.0, 1.0 / max(ink, 1.0));
  view.z += ink * 46.0;

  // A dot takes its colour from the sheet it is over: past the edge, it changes with it.
  bool below = onScreen.y < uEdge;
  float dark = below ? uDark.y : uDark.x;

  // Halftone, lit by a lamp close to the shape. On a light ground the shadows carry the ink, on a dark one the highlights do.
  vec3 normal = mix(aNormalsA.xyz, aNormalsB.xyz, m);
  float lit = min(1.0, length(normal));
  vec3 n = normalize(normalMatrix * normal + 1e-6);
  vec3 lamp = modelViewMatrix[3].xyz + uLight * length(modelViewMatrix[0].xyz) * 1.6 - view.xyz;
  float light = dot(n, normalize(lamp)) * 0.5 + 0.5;
  float shade = mix(1.22, 0.45, smoothstep(0.14, 0.95, light));
  float glow = mix(0.42, 1.08, smoothstep(0.3, 0.95, light));
  float size = mix(1.0, mix(shade, glow, dark), lit);
  // Dots at the rim shrink before they merge. On paper they may touch: that is what draws the outline.
  float facing = dot(n, normalize(-view.xyz));
  size *= mix(1.0, mix(smoothstep(-0.02, 0.3, facing), smoothstep(-0.02, 0.6, facing), dark), lit);
  size *= 1.0 + 0.22 * mix(on.x, on.y, m);
  size = mix(size, 0.6, fly * 0.8);
  size *= 1.0 + 0.07 * sin(uTime * 1.2 + p.x * 3.0 + p.y * 4.0);
  size *= (1.0 + ink * 0.85) * uShow;

  float t = (m < 0.5 ? tone(uMode.x, aNormalsA.w) : tone(uMode.y, aNormalsB.w)) + ink * 2.4;
  // A flow wraps round to the second ink. The first one is the colour of the text, and stays out of it.
  if (max(m < 0.5 ? uMode.x : uMode.y, 0.0) == 1.0) t = 1.0 + mod(t - 1.0, ${INKS - 1}.0);
  vInk = uInks[int(mod(floor(t), ${INKS}.0)) + (below ? ${INKS} : 0)];

  float pixels = mix(aDotsA.w, aDotsB.w, m) * size * uPixels * uFocal / -view.z;
  vAlpha = min(1.0, pixels / 1.4);
  vSize = max(pixels, 1.4);
  gl_PointSize = vSize + 1.0;
  gl_Position = pixels < 0.15 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * view;
}
`;

export const fragment = /* glsl */ `
varying vec3 vInk;
varying float vAlpha, vSize;

void main() {
  float r = length(gl_PointCoord - 0.5) * (vSize + 1.0);
  float a = clamp(vSize * 0.5 - r + 0.5, 0.0, 1.0) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vInk, a);
}
`;
