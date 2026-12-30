/** From how many places along its way a stroke is known (paint.js). */
export const PLACES = 48;

export const VERTEX = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0., 1.); }`;

/*
  One stroke of clay, point by point. A point lies `along` the way of the brush and so far off its middle; the brush there has a breadth and
  so much paint left. A brush is a row of hairs that hold their paint in tufts, and give it away one sooner than the other; the paper's
  tooth keeps the last of it. Where paint has gathered, at the edge it flowed to and in the streaks between two tufts, it dries darker.
*/
export const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 room;          // the picture, px
uniform float fine;         // points to a px
uniform bool isDown;        // the brush goes down, not to the right
uniform vec3 way[${PLACES}];     // the middle of the brush, half its breadth, how much paint it has: 1 full, 0 a last breath
uniform float widest;       // half its breadth where that is most
uniform float sets;         // where it is set down, px along
uniform float front;        // how far it has come, px along
uniform float wet;          // how wet that end of it still is
uniform float seed;
uniform vec3 deep, clay, thin;
out vec4 paint;

float grain(ivec2 p) {
  uint n = uint(p.x) * 374761393u + uint(p.y) * 668265263u + uint(int(seed)) * 1442695041u;
  n = (n ^ (n >> 13u)) * 1274126177u;
  n = (n ^ (n >> 15u)) * 2246822519u;
  return float((n ^ (n >> 16u)) & 0xffffffu) / 16777215.;
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  ivec2 c = ivec2(i);
  return mix(mix(grain(c), grain(c + ivec2(1, 0)), f.x), mix(grain(c + ivec2(0, 1)), grain(c + ivec2(1, 1)), f.x), f.y);
}

vec3 at(float s) {
  float t = clamp(s, 0., 1.) * ${PLACES - 1}.;
  int i = min(int(t), ${PLACES - 2});
  return mix(way[i], way[i + 1], t - float(i));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, room.y * fine - gl_FragCoord.y) / fine;
  float along = isDown ? p.y : p.x;
  float across = isDown ? p.x : p.y;
  float len = isDown ? room.y : room.x;
  float s = along / len;
  vec3 here = at(s);
  float lean = (at(s + .012).x - at(s - .012).x) / (.024 * len);
  float off = (across - here.x) / sqrt(1. + lean * lean);
  float v = off / max(here.y, .5);
  if (abs(off) > here.y + 16.) { paint = vec4(0.); return; }

  // Lifted, the hairs close up a little
  float u = off / mix(1., here.y / widest, .55) + 400.;
  float tuft = noise(vec2(u / 15., along / 520. + 20.));
  float hair = noise(vec2(u / 4.2 + 90., along / 330.));
  float thread = noise(vec2(u / 1.5 + 270., along / 190.));
  float holds = .36 * tuft + .38 * hair + .26 * thread;
  float tooth = .62 * noise(p / 1.15) + .38 * noise(p / 3.4 + 50.);

  // How much paint is left on this hair, here. Those at the edges had less
  float outer = smoothstep(.62, 1., abs(v));
  float left = here.z + (holds - .5) * 2.1 - .34 * outer * (1.2 - .55 * here.z) + (noise(vec2(along / 60., u / 9.)) - .5) * .22;
  float dry = 1. - clamp(here.z, 0., 1.);
  float lies = smoothstep(-.02, .2 + .12 * dry, left + (tooth - .5) * (.24 + .8 * dry));

  // Its edge, as uneven as a hand is
  float side = v < 0. ? 0. : 40.;
  float uneven = ((noise(vec2(along / 210., 600. + side)) - .5) * 11. + (noise(vec2(along / 47., 610. + side)) - .5) * 4.) * min(1., here.y / 50.)
    + (noise(vec2(along / 11., 620. + side)) - .5) * 1.5;
  float inside = here.y + uneven - abs(off);
  float edge = smoothstep(-.7, 1., inside + (tooth - .5) * (1.6 + 5. * dry));
  // A few hairs stand off from it
  float astray = smoothstep(.66, .8, noise(vec2(u / 1.9 + 700., along / 380.))) * smoothstep(-8., -2.5, inside) * smoothstep(-.1, .5, here.z) * .85;
  float cover = max(lies * edge, astray * smoothstep(.2, .55, tooth + here.z * .5));

  // Set down as a round brush is
  float begins = sets + widest * .5 * (1. - sqrt(max(0., 1. - min(1., v * v)))) + 26. * tuft + 10. * hair;
  cover *= smoothstep(-1., 3., along - begins);

  // It comes: no two hairs are equally far
  float comes = front - along - 46. * tuft - 60. * thread - 34. * v * v;
  cover *= smoothstep(0., 34., comes);
  if (cover < .004) { paint = vec4(0.); return; }

  // How thick it lies: 0 thin, 1 where it gathered
  float rim = exp(-max(inside, 0.) / 3.2) * smoothstep(.3, .75, noise(vec2(along / 70., 640. + side)));
  float streak = (.5 * hair + .5 * thread - .5) * .62 + (tuft - .5) * .5;
  float pool = smoothstep(.55, .95, noise(vec2(along / 240., u / 60.))) * .16;
  float thick = .56 + streak + .3 * rim + pool + .13 * v * (1. - dry) - .3 * dry + .16 * exp(-max(along - begins, 0.) / 70.);
  thick += wet * .42 * exp(-max(comes, 0.) / 260.);
  thick = clamp(thick + (tooth - .5) * .12, 0., 1.);
  vec3 colour = thick < .5 ? mix(thin, clay, thick * 2.) : mix(clay, deep, thick * 2. - 1.);
  float much = cover * mix(.86, .985, clamp(thick * 1.6 + .2, 0., 1.) * (1. - .35 * dry));
  paint = vec4(colour * much, much);
}`;
