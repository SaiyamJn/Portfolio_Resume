/** How many recent pointer positions leave ink behind. */
export const TRAIL = 14;

export const vertex = /* glsl */ `
#define PI 3.14159265
uniform float uMorph, uShow, uTime, uPixels, uFocal, uDark, uPulse;
uniform vec2 uMode;
uniform float uBands[8];
uniform vec3 uLight;
uniform vec3 uTrail[${TRAIL}];
attribute vec4 aDotsA, aDotsB, aNormalsA, aNormalsB;
attribute float aSeed;
varying float vAccent, vAlpha, vSize;

float accent(float mode, float tag) {
  if (mode < 0.5) return clamp(tag, 0.0, 1.0);
  if (mode < 1.5) return 1.0 - smoothstep(0.0, 0.2, fract(uPulse - tag));
  return uBands[int(tag + 0.5)];
}

vec3 lift(float mode, vec3 p, float tag) {
  if (mode < 1.5) return p;
  float on = uBands[int(tag + 0.5)];
  return vec3(p.x * (1.0 + 0.07 * on), p.y, p.z * (1.0 + 0.07 * on));
}

void main() {
  // Each dot leaves a little earlier or later than its neighbours.
  float m = smoothstep(aSeed * 0.4, aSeed * 0.4 + 0.6, uMorph);
  float fly = sin(m * PI);

  vec3 a = lift(uMode.x, aDotsA.xyz, aNormalsA.w);
  vec3 b = lift(uMode.y, aDotsB.xyz, aNormalsB.w);
  vec3 p = mix(a, b, m);
  vec3 q = p * 2.4 + aSeed * 1.6;
  p += fly * 0.34 * vec3(
    sin(q.y * 1.3 + uTime * 0.5) + cos(q.z),
    sin(q.z * 1.2 + 1.3) + cos(q.x * 1.4 + uTime * 0.4),
    sin(q.x + 2.1) + cos(q.y * 1.1));

  vec4 view = modelViewMatrix * vec4(p, 1.0);

  // The pointer leaves ink: dots near its path swell, rise and take the accent.
  vec2 onScreen = view.xy * uFocal / -view.z;
  float ink = 0.0;
  vec2 push = vec2(0.0);
  for (int i = 0; i < ${TRAIL}; i++) {
    vec2 away = onScreen - uTrail[i].xy;
    float w = uTrail[i].z * exp(-dot(away, away) / 5200.0);
    ink += w;
    push += away * w * 0.12;
  }
  ink = min(ink, 1.0);
  view.xy += push * min(1.0, 1.0 / max(ink, 1.0));
  view.z += ink * 46.0;

  // Halftone, lit by a lamp close to the shape. On a light ground the shadows carry the ink, on a dark one the highlights do.
  vec3 normal = mix(aNormalsA.xyz, aNormalsB.xyz, m);
  float lit = min(1.0, length(normal));
  vec3 n = normalize(normalMatrix * normal + 1e-6);
  vec3 lamp = modelViewMatrix[3].xyz + uLight * length(modelViewMatrix[0].xyz) * 1.6 - view.xyz;
  float light = dot(n, normalize(lamp)) * 0.5 + 0.5;
  float shade = mix(1.22, 0.2, smoothstep(0.14, 0.9, light));
  float glow = mix(0.16, 0.92, smoothstep(0.4, 1.0, light));
  float size = mix(1.0, mix(shade, glow, uDark), lit);
  // Dots at the rim shrink before they merge. On paper they may touch: that is what draws the outline.
  float facing = dot(n, normalize(-view.xyz));
  size *= mix(1.0, mix(smoothstep(-0.02, 0.3, facing), smoothstep(-0.02, 0.75, facing), uDark), lit);
  size = mix(size, 0.55, fly * 0.8);
  size *= 1.0 + 0.07 * sin(uTime * 1.2 + p.x * 3.0 + p.y * 4.0);
  size *= (1.0 + ink * 0.85) * uShow;

  vAccent = max(mix(accent(uMode.x, aNormalsA.w), accent(uMode.y, aNormalsB.w), m), smoothstep(0.12, 0.6, ink));
  float pixels = mix(aDotsA.w, aDotsB.w, m) * size * uPixels * uFocal / -view.z;
  vAlpha = min(1.0, pixels / 1.4);
  vSize = max(pixels, 1.4);
  gl_PointSize = vSize + 1.0;
  gl_Position = pixels < 0.15 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * view;
}
`;

export const fragment = /* glsl */ `
uniform vec3 uInk, uAccent;
varying float vAccent, vAlpha, vSize;

void main() {
  float r = length(gl_PointCoord - 0.5) * (vSize + 1.0);
  float a = clamp(vSize * 0.5 - r + 0.5, 0.0, 1.0) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(mix(uInk, uAccent, vAccent), a);
}
`;
