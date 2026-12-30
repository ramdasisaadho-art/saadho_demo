/*
  How light paints a picture onto its ground (lightPainter.js draws with these). `t` goes from 0, the bare ground, to 1, the photograph.

    WAYS.brush  the light comes in slantwise in long strokes, as through leaves in the morning. Where it falls it is gold leaf; the gold thins, and the
                photograph is there. Each row of strokes begins a little after the one over it
    WAYS.drawn  the photograph's own light comes first: what is brightest in it is drawn in gold, then what is less bright, and its shadows last

  `ground` is what lies there before, `paper` what the photograph is printed on (its white is the page's own paper), `gold`, `pale` and `umber` the leaf's.
*/
export const VERTEX = `#version 300 es
in vec2 corner;
out vec2 at;
void main() {
  at = vec2(corner.x * .5 + .5, .5 - corner.y * .5);
  gl_Position = vec4(corner, 0., 1.);
}`;

const HEAD = `#version 300 es
precision highp float;
in vec2 at;
out vec4 ink;
uniform sampler2D picture;
uniform float t, ratio, pictureRatio, side;
uniform vec2 place;
uniform vec3 ground, paper, gold, pale, umber;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float light(vec3 c) { return dot(c, vec3(.3, .59, .11)); }

// As object-fit: cover, at object-position: place
vec2 covered() {
  vec2 seen = ratio > pictureRatio ? vec2(1., pictureRatio / ratio) : vec2(ratio / pictureRatio, 1.);
  return (1. - seen) * place + at * seen;
}
`;

const BRUSH = `${HEAD}
const float SLANT = .13;
void main() {
  vec3 photo = texture(picture, covered()).rgb;
  float l = light(photo);
  vec2 a = vec2((side > 0. ? 1. - at.x : at.x) * ratio, at.y);
  // Along a stroke, and across: they fall from the side the light comes from
  float across = a.y + (ratio - a.x) * SLANT;
  float whole = 1. + ratio * SLANT;
  float row = across / whole * (ratio > 1. ? 4. : 5.) + (noise(vec2(a.x * 1.3, 3.)) - .5) * .55;
  float one = floor(row);
  float hair = noise(vec2(a.x * 1.6 + one * 9., across * 110.)) * .55 + noise(vec2(a.x * 5., across * 330.)) * .45;
  float begins = across / whole * .32 + hash(vec2(one, 4.)) * .06;
  float past = (t - begins) * 2.55 - (a.x / ratio + hair * .34 - .17 + abs(fract(row) - .5) * .20);
  float leaf = smoothstep(0., .02, past);
  float there = smoothstep(0., .55, past - .24);
  vec3 g = mix(mix(gold, umber, .16), mix(gold, pale, .34), l);
  g = mix(g, pale, pow(hair, 1.8) * .72);
  // A glint goes along behind the edge
  g = mix(g, pale, exp(-pow((past - .2) * 5., 2.)) * .6);
  ink = vec4(mix(ground, mix(g, photo * paper, there), leaf), 1.);
}`;

const DRAWN = `${HEAD}
void main() {
  vec2 u = covered();
  vec3 photo = texture(picture, u).rgb;
  float l = light(photo);
  float cloud = noise(at * vec2(ratio, 1.) * 4.) * .6 + noise(at * vec2(ratio, 1.) * 9.) * .4;
  float around = l * .5 + light(textureLod(picture, u, 3.5).rgb) * .5 + (cloud - .5) * .16 + (at.x - .5) * -.10;
  float past = around - (1.06 - t * 1.72);
  float leaf = smoothstep(0., .05, past);
  float there = smoothstep(.02, .34, past - .10 * l - .04);
  vec3 g = mix(mix(gold, umber, .7), gold, smoothstep(.08, .5, l));
  g = mix(g, mix(gold, pale, .7), smoothstep(.5, .95, l));
  g = mix(g, mix(gold, pale, .4), (1. - smoothstep(0., .1, past)) * .7);
  ink = vec4(mix(ground, mix(g, photo * paper, there), leaf), 1.);
}`;

export const WAYS = { brush: BRUSH, drawn: DRAWN };
