/*
  The branch as it is painted: from the trunk out along its wood, each twig after the one it grows from, each leaf after its twig. When paint comes where is
  said by a map (maps/make.mjs); here that is held against the clock, for every point of the picture, and paint comes up in it by its light, as
  a wash does on paper.
*/
const CORNERS = `
attribute vec2 at;
varying vec2 place;
void main() {
  place = vec2(at.x, 1.0 - at.y);
  gl_Position = vec4(at * 2.0 - 1.0, 0.0, 1.0);
}`;

const PAINT = `
precision highp float;
varying vec2 place;
uniform sampler2D painting;
uniform sampler2D grows;
uniform float isSpring;
// How far wood and leaves have come, 0 to 1
uniform vec2 come;
const float WET = 0.11;
const vec3 BARK = vec3(0.4, 0.28, 0.09);
float isThere(float comes, float now) { return smoothstep(comes, comes + WET, now * (1.0 + WET)); }
void main() {
  vec3 when = texture2D(grows, place).rgb;
  vec4 paint = texture2D(painting, place);
  if (isSpring < 0.5) {
    gl_FragColor = paint * isThere(when.r, come.x);
    return;
  }
  float wood = isThere(when.g, come.x);
  float isLeaf = step(0.02, when.b);
  float leaf = mix(smoothstep(0.4, 0.6, come.y), isThere(when.b, come.y), isLeaf);
  vec4 now = paint * mix(wood, leaf, isLeaf);
  // The wood that this leaf will hide
  float bare = when.r * wood * (1.0 - leaf) * (1.0 - now.a) * 0.88;
  gl_FragColor = now + vec4(BARK, 1.0) * bare;
}`;

/** Draws the branch on a canvas as far as it has come: { size(w, h), draw(wood, leaves), end() }. null where there is no WebGL. */
export function branchPainter(canvas, { painting, grows, isSpring }) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, CORNERS], [gl.FRAGMENT_SHADER, PAINT]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, 'at');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const place = (name) => gl.getUniformLocation(program, name);

  [[painting, 'painting', true], [grows, 'grows', false]].forEach(([image, name, isSeenThrough], i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, isSeenThrough);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [what, how] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, what, how);
    gl.uniform1i(place(name), i);
  });
  gl.uniform1f(place('isSpring'), isSpring ? 1 : 0);
  const come = place('come');

  return {
    size(w, h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    },
    draw(wood, leaves) {
      gl.uniform2f(come, wood, leaves);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    end: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}
