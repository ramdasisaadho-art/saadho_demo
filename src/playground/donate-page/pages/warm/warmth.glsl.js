/*
  The light of the page, as one small shader. The photograph is seen in two lights, and `heat` (0 to 1) says of every place which:
    cold   a winter morning: pale, its colours nearly gone, softened by what lies in the air
    warm   the photograph's own colours, with a low sun in them
  Or, on paper: first a pale wash of ink on it, and then its colours, that go into the wet paper as watercolour does.
  When a place grows warm is in the photograph's map (maps/make.mjs); how it does, thread by thread, is worked out here from the photograph itself.
*/
export const VERTEX = `#version 300 es
in vec2 corner;
out vec2 at;
void main() { at = vec2(corner.x, -corner.y) * .5 + .5; gl_Position = vec4(corner, 0., 1.); }`;

export const FRAGMENT = `#version 300 es
precision highp float;
in vec2 at;
out vec4 color;
uniform sampler2D photo, map, air, finger;
uniform vec2 room;       // the canvas, px
uniform vec4 box;        // the photograph on it, px: left, top, width, height
uniform vec4 fade;       // how softly it ends, in parts of itself: left, right, top, bottom (0: it doesn't)
uniform vec3 gone;       // how far each going of the warmth is: first, back, whole
uniform vec4 breath[2];  // left, top, size, strength
uniform vec4 paper;      // the paper's colour, and 1 where the photograph stands on it
uniform float clock, mist, show, bright;

const vec3 LIGHT = vec3(.299, .587, .114);

void main() {
  vec2 u = (at * room - box.xy) / box.zw;
  float tall = box.w / box.z;
  vec2 cloth = vec2(u.x, u.y * tall);

  // What drifts: two layers of the same air, one over the other
  vec2 wind = vec2(clock * .006, clock * -.0012);
  float drift = texture(air, cloth * vec2(.34, .62) + wind).r * .62 + texture(air, cloth * vec2(.8, 1.3) - wind * 1.7 + .37).g * .38;

  // (on paper its edge is as uneven as a wash's)
  drift = mix(drift, texture(air, cloth * 1.15).r * .7 + texture(air, cloth * 3.1).b * .3, paper.a);
  vec2 edge = smoothstep(vec2(0.), max(fade.xz, 1e-4), u + (drift - .5) * fade.xz * .8) * smoothstep(vec2(0.), max(fade.yw, 1e-4), 1. - u + (drift - .5) * fade.yw * .6);
  edge *= smoothstep(vec2(0.), max(fade.xz * .45, 1e-4), u) * smoothstep(vec2(0.), max(fade.yw * .45, 1e-4), 1. - u);
  float seen = edge.x * edge.y * step(0., u.x) * step(u.x, 1.) * step(0., u.y) * step(u.y, 1.);
  u = clamp(u, .001, .999);

  vec3 own = texture(photo, u).rgb;
  vec3 near = textureLod(photo, u, 1.6).rgb;
  float lit = dot(own, LIGHT);
  float round = dot(textureLod(photo, u, 4.2).rgb, LIGHT);
  // Lit threads are quick, dark ones slow; and no two alike
  float thread = clamp((lit - round) * 1.5, -.16, .2) + (texture(air, cloth * 5.3).b - .5) * .16 + (texture(air, cloth * 17.).a - .5) * .08;

  // Over skin and dyed cloth it goes evenly: a face is never in patches
  float even = smoothstep(.1, .28, max(near.r, max(near.g, near.b)) - min(near.r, min(near.g, near.b)));
  thread *= 1. - .7 * even;
  // Wet paper takes it in wide lobes
  thread += paper.a * (texture(air, cloth * 1.7 + .2).r - .5) * .34;

  vec3 when = texture(map, u).rgb;
  float people = 1. - smoothstep(.8, .98, min(when.r, when.g));
  // It is looked for in a small round of places, so that it ends softly also where the picture holds it up (at the edge of the shawl)
  vec3 warmth = vec3(0.), ahead = vec3(0.);
  vec3 by = thread * vec3(.36, .36, .3) - .03;
  for (int i = 0; i < 9; i++) {
    float turn = float(i) * 2.4;
    vec2 to = vec2(cos(turn), sin(turn) / tall) * sqrt(float(i) / 9.) * .026;
    vec3 there = texture(map, u + to * (1. + thread * 2.)).rgb;
    vec3 since = gone * vec3(1.14, 1.14, 1.5) - there + by - step(gone, vec3(0.)) * 2. - smoothstep(.93, 1., there) * vec3(1., 1., 0.);
    warmth += smoothstep(vec3(0.), vec3(.17, .17, .5) + vec3(.15, .15, 0.) * max(even, paper.a), since + .05 * even);
    // A glow goes before it, in the threads that will take it first
    ahead += exp(-pow((since + .05) / .06, vec3(2.)));
  }
  warmth /= 9.;
  ahead /= 9.;
  float touch = texture(finger, u).r * 1.35;
  float byFinger = smoothstep(.16, .62, touch + thread * .9 * smoothstep(0., .2, touch));
  float heat = max(max(warmth.r, warmth.g), max(warmth.b, byFinger));

  // Cold
  float hush = dot(mix(own, near, .3), LIGHT);
  float pale = smoothstep(-.06, .95, hush) * .74 + hush * .3;
  vec3 cold = mix(vec3(.075, .115, .165), vec3(.84, .905, .96), pale);
  cold += (near - dot(near, LIGHT)) * mix(.12, .2, people);

  // Warm: first its colours come back, then a low sun is in them
  vec3 sun = own * vec3(1.03, .985, .92) + vec3(.044, .027, .004) * (.3 + lit);
  vec3 o = mix(cold, mix(vec3(lit), own, .5 + .5 * smoothstep(.1, .8, heat)), smoothstep(0., .7, heat));
  o = mix(o, sun, smoothstep(.3, 1., heat));
  float glow = max(max(ahead.r, ahead.g), ahead.b * .55) * (1. - heat);
  o += vec3(.27, .135, .05) * glow * (1. - .85 * even) * (.2 + lit) * (.8 + 2. * max(thread, 0.));

  // The air lies behind the people more than before them, low more than high, and warmth clears it
  float veil = smoothstep(.36, .74, drift) * mist * mix(1., .2, people) * mix(1., .14, heat);
  for (int i = 0; i < 2; i++) {
    vec2 d = (cloth - breath[i].xy * vec2(1., tall)) / max(breath[i].z, 1e-3);
    float puff = exp(-dot(d, d) * 2.2) * smoothstep(.1, .62, texture(air, cloth * 2.6 - breath[i].xy * 2.2).r);
    veil += puff * breath[i].w;
  }
  vec3 fog = mix(vec3(.72, .79, .86), vec3(.86, .72, .56), smoothstep(.2, 1., heat));
  o = mix(o, fog, clamp(veil, 0., .9) * .62) * bright;

  // On paper: a wash of ink, light enough to be paper still and dark enough for a face; and where colour is just arriving, its pigment gathers
  float wash = smoothstep(.02, .86, hush);
  vec3 ink = mix(vec3(.36, .33, .32), paper.rgb, .1 + .9 * wash) + (texture(air, cloth * 9.).a - .5) * .03;
  float wet = heat * (1. - heat) * 4.;
  // (what is white in the photograph is the paper itself)
  float white = smoothstep(.5, .8, round) * (1. - smoothstep(.05, .2, max(near.r, max(near.g, near.b)) - min(near.r, min(near.g, near.b))));
  vec3 bare = paper.rgb * min(1., .28 + .92 * lit);
  vec3 laid = mix(ink, mix(own, bare, .06 + .8 * white), smoothstep(.05, .95, heat));
  laid *= 1. - (1. - own) * wet * .16;
  o = mix(o, laid, paper.a);

  // Where there is no photograph, only the air
  float only = smoothstep(.34, .8, drift) * mist * .24 * (1. - paper.a);
  vec3 airy = mix(vec3(.62, .70, .78), vec3(.80, .62, .44), clamp(gone.b, 0., 1.)) * only;
  // (a grain finer than one sees, or the soft darks would show steps)
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  color = vec4(mix(airy, o, seen) + grain * .008, mix(only, 1., seen)) * show;
}`;
