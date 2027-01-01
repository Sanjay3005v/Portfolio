export const SHEET_VERT = /* glsl */ `
attribute vec3 iInfo; // solid, part, -
uniform vec3 uEye;
varying vec3 vPos;
varying float vSolid;
varying float vPart;

void main() {
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vPos = worldPos.xyz;
  vSolid = iInfo.x;
  vPart = iInfo.y;
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`

export const SHEET_FRAG = /* glsl */ `
uniform vec3 uPalette[48];
uniform vec3 uKey;
uniform float uFill;
uniform float uRelief[16];
uniform vec3 uEye;
uniform float uIsLight;
varying vec3 vPos;
varying float vSolid;
varying float vPart;

void main() {
  if (vSolid < 0.5) discard;
  vec3 dx = dFdx(vPos);
  vec3 dy = dFdy(vPos);
  vec3 cr = cross(dx, dy);
  float crLen = length(cr);
  vec3 n = crLen > 1e-6 ? cr / crLen : vec3(0.0, 0.0, 1.0);
  vec3 keyDir = normalize(uKey);
  float l = 0.25 + 0.75 * abs(dot(n, keyDir));
  int pIdx = clamp(int(vPart + 0.5), 0, 15);
  vec3 c0 = uPalette[pIdx * 3];
  vec3 c1 = uPalette[pIdx * 3 + 1];
  vec3 tint = c0 * uFill * l;

  vec3 viewDir = normalize(uEye - vPos);
  if (dot(n, viewDir) < 0.0) n = -n;
  float lit = max(dot(n, keyDir), 0.0);
  float edge = 1.0 - max(dot(n, viewDir), 0.0);
  vec3 cloth = mix(c0, c1, lit);
  tint += cloth * uRelief[pIdx] * (0.10 + lit + 0.5 * edge * edge * edge);

  if (uIsLight > 0.5) {
    vec3 paper = vec3(0.955, 0.945, 0.915);
    vec3 lightTint = mix(paper, paper - tint * 0.22, 0.65);
    gl_FragColor = vec4(lightTint, 1.0);
  } else {
    gl_FragColor = vec4(tint, 1.0);
  }
}
`

export const GLYPH_VERT = /* glsl */ `
attribute vec3 iPos;
attribute vec3 iTan;
attribute vec3 iNrm;
attribute vec3 iSource;
attribute vec4 iInfoA; // scale, charLayer, part, tone
attribute vec4 iInfoB; // birth, seed, gain, release

uniform vec3 uEye;
uniform vec3 uPalette[48];
uniform float uGloss[16];
uniform float uRamped[16];
uniform float uTime;
uniform float uCell;
uniform vec3 uKey;
uniform vec4 uGain; // keyGain, ambient, rim, through
uniform vec2 uSwap;
uniform float uLife;
uniform float uRampMode; // 0 auto, 1 code, 2 ramp
uniform float uDense[8];
uniform float uSparse[8];
uniform float uRamp[8];
uniform float uIsLight;

varying vec2 vUv;
varying float vLayer;
varying vec4 vColor;

float hash(float x) {
  return fract(sin(x * 91.345) * 47453.5453);
}

float smoothVal(float a, float b, float x) {
  float k = clamp((x - a) / (b - a), 0.0, 1.0);
  return k * k * (3.0 - 2.0 * k);
}

vec3 curlWind(vec3 p, float t) {
  return vec3(
    sin(1.7 * p.y + t) + cos(2.3 * p.z - t),
    sin(1.9 * p.z + t) + cos(1.5 * p.x + t),
    sin(2.1 * p.x - t) + cos(1.8 * p.y + t)
  );
}

void main() {
  float scale = iInfoA.x;
  float ch = iInfoA.y;
  int pIdx = clamp(int(iInfoA.z + 0.5), 0, 15);
  float rawTone = iInfoA.w;
  float tone = max(rawTone, 0.0);

  float birth = iInfoB.x;
  float seed = iInfoB.y;
  float gain = iInfoB.z;
  float release = iInfoB.w;

  // 1. Assemble flight from code origin to 3D surface
  float k = clamp((uTime - birth) / 0.95, 0.0, 1.0);
  if (k <= 0.001) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    vUv = vec2(0.0);
    vLayer = 0.0;
    vColor = vec4(0.0);
    return;
  }

  float ease = 1.0 - pow(1.0 - k, 3.0);
  float arc = sin(3.14159265 * k) * (0.02 + 0.14 * seed);
  vec3 nearPos = iPos + 0.13 * curlWind(iPos * 1.3 + seed * 9.0, uTime);
  vec3 startPos = seed < 0.2 ? iSource : nearPos;
  vec3 pos = startPos + (iPos - startPos) * ease + arc * curlWind(iPos * 1.3 + seed * 2.0, uTime);
  float glowStart = seed < 0.2 ? 0.45 : 0.05;
  float alpha = smoothVal(0.0, 0.3, k) * mix(glowStart, 1.0, pow(k, 7.0));

  // 2. Detachment & drift
  vec3 N = normalize(iNrm);
  vec3 T = normalize(iTan);
  float age = uTime - release;
  float back = smoothVal(3.6, 4.3, age);
  bool away = (age > 0.0) && (age < 3.5);
  if (away) {
    float a = max(age, 0.0);
    vec3 push = N * (0.25 * a + 0.05 * a * a);
    vec3 rise = vec3(0.0, 0.16, 0.0) * pow(a, 1.5);
    vec3 wind = 0.10 * a * curlWind(pos * 1.6 + seed * 3.0, 0.6 * uTime);
    pos = pos + push + rise + wind;
    alpha *= smoothVal(3.4, 1.2, age);
  } else if (age >= 3.5) {
    alpha *= back;
  }

  float landing = 1.0 - smoothVal(0.7, 1.0, k);
  float loose = away ? smoothVal(0.0, 0.5, age) : landing;

  // 3. Orient toward surface & slightly toward camera
  vec3 V = normalize(uEye - pos);
  if (dot(N, V) < 0.0) {
    N = -N;
    T = -T;
  }
  float facing = dot(N, V);
  vec3 N2 = normalize(mix(N, V, mix(0.38, 0.85, loose)));
  vec3 T2 = normalize(T - N2 * dot(T, N2));
  vec3 B2 = cross(N2, T2);

  // 4. FormFlux per-character lighting
  vec3 L = normalize(uKey);
  float nl = dot(N, L);
  float keyLight = max(nl, 0.0) + uGain.w * max(-nl, 0.0);
  float rim = pow(max(1.0 - facing, 0.0), 2.5);
  float lit = uGain.y + uGain.x * keyLight + uGain.z * rim;

  float across = dot(T, normalize(L + V));
  float shine = pow(max(1.0 - across * across, 0.0), 40.0);
  lit += uGloss[pIdx] * shine;
  lit = mix(lit, 0.70, loose);

  // 5. Shimmer, dense/sparse swap & light-ramp override
  float beat = sin(uTime * (1.5 + 3.0 * seed) + seed * 80.0);
  float spark = pow(max(beat, 0.0), 24.0) * step(0.86, hash(seed * 7.0));
  int pick = int(clamp(hash(seed * 3.1) * 8.0, 0.0, 7.0));

  bool useRamp = (uRampMode > 1.5) || (uRampMode < 0.5 && uRamped[pIdx] > 0.5);
  if (!useRamp && loose < 0.5 && ch < 94.5) {
    if (lit > 1.02 && seed > uSwap.x) ch = uDense[pick];
    if (lit < 0.20 && seed > uSwap.y) ch = uSparse[pick];
  }
  if (useRamp && ch < 94.5) {
    float slope = uGain.y + uGain.x * max(nl, -0.35 * nl);
    float rStep = (slope * gain - 0.22) * 8.4 + (seed - 0.5) * 1.5;
    int rIdx = int(clamp(rStep, 0.0, 7.0));
    ch = uRamp[rIdx];
  }

  float tick = floor(uTime * 9.0 + seed * 9.0);
  if (uLife > 0.01 && ch < 94.5 && hash(tick * 0.17 + seed * 13.0) > 1.0 - 0.015 * uLife) {
    ch = 1.0 + floor(hash(tick + seed) * 93.0);
  }

  int m = pIdx * 3;
  vec3 body = mix(uPalette[m + 1], uPalette[m + 2], tone);
  vec3 color = mix(uPalette[m], body, smoothVal(0.05, 0.75, lit));
  color *= (0.30 + 1.05 * lit) * (1.0 + min(rawTone, 0.0));
  color = mix(color, vec3(dot(color, vec3(0.333))) * 1.5, 0.22 * smoothVal(0.9, 1.5, lit));
  color *= mix(clamp(facing * 1.5, 0.30, 1.0), 1.0, loose);
  color *= gain * (1.0 + 1.6 * spark * uLife);

  if (uIsLight > 0.5) {
    // Rich ink tones on warm archival paper
    float lum = dot(color, vec3(0.299, 0.587, 0.114));
    vec3 saturated = mix(vec3(0.08, 0.09, 0.12), color * 0.72, 0.82);
    color = mix(saturated, vec3(0.05, 0.06, 0.09), smoothVal(0.7, 1.4, lum) * 0.25);
  }

  float glyphSize = scale * uCell * mix(0.92, 1.10, smoothVal(0.2, 1.1, lit));
  vec3 world = pos + V * 0.022 + (T2 * position.x + B2 * position.y) * glyphSize;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);

  alpha *= smoothVal(0.02, 0.22, facing + loose);
  if (alpha < 0.005) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }

  vUv = vec2(position.x + 0.5, 0.5 - position.y);
  vLayer = ch;
  vColor = vec4(color, alpha);
}
`

export const GLYPH_FRAG = /* glsl */ `
uniform sampler2D uAtlas;
uniform float uCols;
uniform float uRows;
uniform float uIsLight;

varying vec2 vUv;
varying float vLayer;
varying vec4 vColor;

void main() {
  float idx = floor(vLayer + 0.5);
  float col = mod(idx, uCols);
  float row = floor(idx / uCols);
  vec2 cellUv = (vec2(col, row) + clamp(vUv, 0.02, 0.98)) / vec2(uCols, uRows);
  float mask = texture2D(uAtlas, cellUv, -0.5).a;
  if (mask * vColor.a < 0.01) discard;

  if (uIsLight > 0.5) {
    gl_FragColor = vec4(vColor.rgb, vColor.a * mask);
  } else {
    gl_FragColor = vec4(vColor.rgb * vColor.a * mask, vColor.a * mask);
  }
}
`
