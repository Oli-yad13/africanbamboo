/*
 * Forest fog: domain-warped fbm wisps rolling across the right of the hero,
 * parting around the pointer and lifting away as the page scrolls. Output is
 * premultiplied alpha over the photo.
 */

export const vert = /* glsl */ `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

export const frag = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_ptr;      // pointer, 0..1, y up
uniform float u_ptrAmt;  // how much the pointer is parting the mist
uniform float u_lift;    // scroll progress through the hero, 0..1
uniform float u_intro;   // 0 at load, 1 once settled
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = r * p * 2.03 + 11.7;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  // Soft wisps, a little longer than tall, rolling slowly to the left.
  vec2 p = vec2(uv.x * aspect * 1.6, uv.y * 2.2);

  float t = u_time * 0.03;
  p.y -= u_lift * 1.6;
  vec2 warp = vec2(fbm(p * 0.6 + vec2(t * 0.6, 0.0)), fbm(p * 0.6 + vec2(-t * 0.25, t * 0.15) + 5.2));
  float n = fbm(p + warp * 1.4 + vec2(t, -t * 0.3));

  // Heaviest down the right of the frame, a thin breath along the bottom,
  // and the left kept clear for the words.
  float right = smoothstep(0.38, 0.95, uv.x);
  float low = (1.0 - smoothstep(0.0, 0.35, uv.y)) * 0.45;
  float band = clamp(right * (0.55 + 0.45 * smoothstep(0.1, 0.6, uv.y)) + low, 0.0, 1.0);
  float density = smoothstep(0.36, 0.74, n) * band;

  // At load the fog stands a little thicker, then thins to its drift.
  density *= 1.0 + (1.0 - u_intro) * 0.6;

  // The pointer parts the fog like a hand through cloud.
  vec2 d = (uv - u_ptr) * vec2(aspect, 1.0);
  float hole = smoothstep(0.05, 0.24, length(d) + (n - 0.5) * 0.1);
  density *= mix(1.0, hole, u_ptrAmt);

  // Scrolling lifts it away.
  density *= 1.0 - u_lift * 0.7;

  vec3 col = mix(vec3(0.80, 0.84, 0.86), vec3(0.95, 0.96, 0.96), n);
  float a = clamp(density * 1.05, 0.0, 0.72);
  outColor = vec4(col * a, a);
}
`;
