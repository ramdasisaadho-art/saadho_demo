import { FRAGMENT, VERTEX } from './worlds.glsl.js';

const NAMES = ['from', 'to', 'fromAt', 'toAt', 'fromRatio', 'toRatio', 'fromLow', 'toLow', 'hand', 'come', 'far', 'paper', 'ground', 'high', 'by'];

/**
 * Draws two photographs that share a hand (worlds.glsl.js) on a canvas. Null where there is no WebGL 2.
 *   add(name, img), has(name)     a photograph that is loaded
 *   draw({ from, to, come, hand, far, paper, ground, by })   from, to: { name, at: worldsWay's { o, m }, ratio, low };  hand: [x, y, x, y], paper: [left, to, foot, to], in CSS px;  ground: the paper's [red, green, blue], 0 to 1
 *   size(w, h), free()
 */
export function worldsPainter(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (import.meta.env.DEV && !gl.isContextLost()) console.warn(gl.getProgramInfoLog(program), ...gl.getAttachedShaders(program).map((s) => gl.getShaderInfoLog(s)));
    return null;
  }
  gl.useProgram(program);
  const at = Object.fromEntries(NAMES.map((name) => [name, gl.getUniformLocation(program, name)]));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'corner');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1i(at.from, 0);
  gl.uniform1i(at.to, 1);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);

  const photos = new Map();
  const lay = (unit, which, { name, at: { o, m }, ratio, low }) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, photos.get(name));
    const n = m[0] * m[0] + m[1] * m[1];
    gl.uniform4f(at[`${which}At`], o[0], o[1], m[0] / n, -m[1] / n);
    gl.uniform1f(at[`${which}Ratio`], ratio);
    gl.uniform1f(at[`${which}Low`], low);
  };
  return {
    has: (name) => photos.has(name),
    add(name, img) {
      const made = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, made);
      for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      photos.set(name, made);
    },
    size(w, h) {
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    },
    draw({ from, to, come, hand, far, paper, ground, by }) {
      lay(0, 'from', from);
      lay(1, 'to', to);
      gl.uniform1f(at.come, come);
      gl.uniform4fv(at.hand, hand);
      gl.uniform1f(at.far, far);
      gl.uniform4fv(at.paper, paper);
      gl.uniform3fv(at.ground, ground);
      gl.uniform1f(at.high, canvas.height);
      gl.uniform1f(at.by, by);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    free() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
