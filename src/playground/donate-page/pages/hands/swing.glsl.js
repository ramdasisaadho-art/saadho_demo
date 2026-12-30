/*
  Things that hang in a photograph, swinging. Nothing is cut out: round each of them the picture itself is drawn a little to the side, more the further down
  from where it hangs, and less towards its edges, where the background is soft and shows nothing of it.
  things: [x, top, bottom, half as wide as the part of the picture that goes along], in shares of the photograph; angles: how far each has swung
*/
export const VERTEX = `attribute vec2 a; varying vec2 v; void main() { v = vec2(a.x, 1.0 - a.y) * 1.0; gl_Position = vec4(a * 2.0 - 1.0, 0.0, 1.0); }`;

export const FRAGMENT = `precision highp float;
varying vec2 v;
uniform sampler2D photo;
uniform float high;
uniform vec4 things[3];
uniform float angles[3];
void main() {
  vec2 p = v;
  for (int i = 0; i < 3; i++) {
    vec4 it = things[i];
    float down = max(0.0, p.y - it.y);
    float long = it.z - it.y;
    float goes = angles[i] * min(down, long) * high;
    // It fades out at both sides and under it
    float side = smoothstep(it.w, it.w * 0.45, abs(p.x - goes - it.x));
    float under = 1.0 - smoothstep(long, long * 1.12, down);
    p.x -= goes * side * under;
  }
  gl_FragColor = texture2D(photo, p);
}`;
