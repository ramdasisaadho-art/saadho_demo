/* Two worlds round one pair of hands (drawWorlds.js) */
export const VERTEX = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0., 1.); }`;

export const FRAGMENT = `#version 300 es
precision highp float;

uniform sampler2D from, to;
// Where each lies: its corner in the window, and one over its size and turn (a complex number); how wide it is to its height
uniform vec4 fromAt, toAt;
uniform float fromRatio, toRatio;
// …and how far down it is shown
uniform float fromLow, toLow;
// The hand in the window: wrist, fingers
uniform vec4 hand;
// How far the next world has come, and how far from the hands it has to go
uniform float come, far;
// Where the picture goes into the paper: at the left (from, to), at the foot (from, to)
uniform vec4 paper;
uniform vec3 ground;
// The canvas's height, and its px to a CSS px
uniform float high, by;

out vec4 color;

vec2 times(vec2 a, vec2 b) { return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x); }

vec2 placeIn(vec2 at, vec4 lies, float ratio) {
  vec2 p = times(at - lies.xy, lies.zw);
  return vec2(p.x, p.y * ratio);
}

// Beyond its edge a photograph goes on as a blur of its edge
vec3 seen(sampler2D photo, vec2 p, float low) {
  vec2 inside = clamp(p, vec2(.001), vec2(.999, low - .001));
  return texture(photo, inside, min(length(p - inside) * 90., 6.)).rgb;
}

// Soft unevenness, so that no edge is a drawn circle
float cell(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float cloud(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(cell(i), cell(i + vec2(1, 0)), f.x), mix(cell(i + vec2(0, 1)), cell(i + vec2(1, 1)), f.x), f.y);
}

float fromLine(vec2 p, vec2 a, vec2 b) {
  vec2 along = b - a, there = p - a;
  return length(there - along * clamp(dot(there, along) / dot(along, along), 0., 1.));
}

void main() {
  vec2 at = vec2(gl_FragCoord.x, high - gl_FragCoord.y) / by;
  vec3 picture = seen(from, placeIn(at, fromAt, fromRatio), fromLow);

  if (come > 0.) {
    vec3 next = seen(to, placeIn(at, toAt, toRatio), toLow);
    if (come < 1.) {
      vec2 arm = hand.zw - hand.xy;
      float size = length(arm);
      // The hand and a piece of the arm behind it
      float away = fromLine(at, hand.xy - arm * .55, hand.zw);
      // At first the hand has the light and the colour of the one it lies on
      vec2 held = hand.xy + arm * .6;
      vec3 was = textureLod(from, placeIn(held, fromAt, fromRatio), 5.).rgb;
      vec3 is = textureLod(to, placeIn(held, toAt, toRatio), 5.).rgb;
      float near = exp(-away / size) * (1. - smoothstep(.1, .8, come));
      next *= mix(vec3(1.), clamp((was + .04) / (is + .04), .55, 1.8), near * .8);
      // Its world grows out of it: slowly while it is only hands, then to the edges of the window
      float soft = size * .5 + far * .3 * come;
      float reach = -soft * .5 + (far + soft * 1.6) * come * (.42 + .58 * come) + size * .9 * smoothstep(0., .3, come);
      float uneven = (cloud(at / (size * .55)) - .5) * .5 + (cloud(at / (size * .17) + 7.) - .5) * .18;
      next = mix(picture, next, smoothstep(0., 1., .5 + (reach - away) / soft + uneven * smoothstep(0., .25, come)));
    }
    picture = next;
  }

  // Into the paper: what is light goes first, as with a wash on paper
  float light = dot(picture, vec3(.3, .59, .11));
  float left = clamp((at.x - paper.x) / max(paper.y - paper.x, 1.), 0., 1.);
  float foot = clamp((paper.w - at.y) / max(paper.w - paper.z, 1.), 0., 1.);
  float stays = min(left, 1.) * min(foot, 1.);
  float edge = .1 + .3 * light + (cloud(at / 90.) - .5) * .16;
  float there = smoothstep(edge - .1, edge + .5, stays) * step(.0001, stays);
  // …and its colour grows thinner, as ink does, and never grey
  float thick = there * there;
  color = vec4(mix(ground, ground * pow(max(picture, .004) / ground, vec3(.25 + .75 * there)), smoothstep(0., .85, there) * (.35 + .65 * thick)), 1.);
}`;
