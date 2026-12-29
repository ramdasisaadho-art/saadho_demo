import { FRAGMENT, VERTEX } from './warmth.glsl.js';

const NAMES = ['photo', 'map', 'air', 'finger', 'room', 'box', 'fade', 'gone', 'breath', 'clock', 'mist', 'show', 'bright', 'paper'];
const AIR = 256;

/** Soft unevenness that has no seam, in four sizes: one 256 px square, made once for the page. */
let air;
function airOf() {
  if (air) return air;
  // Always the same: a small sum instead of chance
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const layer = (cells) => {
    const grid = Float32Array.from({ length: cells * cells }, next);
    return (x, y) => {
      const [X, Y] = [(x / AIR) * cells, (y / AIR) * cells];
      const [i, j] = [Math.floor(X), Math.floor(Y)];
      const ease = (t) => t * t * (3 - 2 * t);
      const [a, b] = [ease(X - i), ease(Y - j)];
      const at = (p, q) => grid[(q % cells) * cells + (p % cells)];
      return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
    };
  };
  const sum = (sizes) => {
    const layers = sizes.map(layer);
    const all = layers.reduce((n, _, k) => n + 0.55 ** k, 0);
    return (x, y) => layers.reduce((n, f, k) => n + f(x, y) * 0.55 ** k, 0) / all;
  };
  const channels = [sum([4, 8, 16, 32, 64]), sum([5, 10, 20, 40, 80]), sum([12, 24, 48, 96]), sum([64, 128, 256])];
  air = new Uint8Array(AIR * AIR * 4);
  for (let y = 0; y < AIR; y++) for (let x = 0; x < AIR; x++) channels.forEach((f, c) => { air[(y * AIR + x) * 4 + c] = Math.max(0, Math.min(255, (0.5 + (f(x, y) - 0.5) * 1.5) * 255)); });
  return air;
}

/**
 * Draws photographs in their cold and their warm light on a canvas (warmth.glsl.js). Null where there is no WebGL 2.
 *   add(key, photo, map)     two pictures that are loaded
 *   draw(scenes)             each over the one before: { key, box, fade, gone, breath, clock, mist, show, bright, paper ([red, green, blue, 1]: it stands on that), finger: { wide, high, heat (bytes), isNew } }
 *   size(w, h), free()
 */
export function warmPainter(canvas) {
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
  const to = Object.fromEntries(NAMES.map((name) => [name, gl.getUniformLocation(program, name)]));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'corner');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  ['photo', 'map', 'air', 'finger'].forEach((name, unit) => gl.uniform1i(to[name], unit));
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);

  const texture = (unit, { repeat = false, sizes = false } = {}) => {
    const made = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, made);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, sizes ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return made;
  };
  texture(2, { repeat: true, sizes: true });
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, AIR, AIR, 0, gl.RGBA, gl.UNSIGNED_BYTE, airOf());
  gl.generateMipmap(gl.TEXTURE_2D);
  const none = texture(3);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(1));

  const pictures = new Map();
  return {
    gl,
    has: (key) => pictures.has(key),
    add(key, photo, map) {
      const picture = { photo: texture(0, { sizes: true }) };
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
      gl.generateMipmap(gl.TEXTURE_2D);
      picture.map = texture(1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
      pictures.set(key, picture);
    },
    size(w, h) {
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    },
    draw(scenes) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(to.room, canvas.width, canvas.height);
      for (const { key, box, fade, gone, breath, clock, mist, show, bright = 1, paper = [0, 0, 0, 0], finger } of scenes) {
        const picture = pictures.get(key);
        if (!picture || show <= 0) continue;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, picture.photo);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, picture.map);
        if (finger && !picture.finger) picture.finger = texture(3);
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D, finger ? picture.finger : none);
        if (finger && picture.shown !== finger.turn) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, finger.wide, finger.high, 0, gl.RED, gl.UNSIGNED_BYTE, finger.bytes);
          picture.shown = finger.turn;
        }
        gl.uniform4fv(to.box, box);
        gl.uniform4fv(to.fade, fade);
        gl.uniform3fv(to.gone, gone);
        gl.uniform4fv(to.breath, breath);
        gl.uniform1f(to.clock, clock);
        gl.uniform1f(to.mist, mist);
        gl.uniform1f(to.show, show);
        gl.uniform1f(to.bright, bright);
        gl.uniform4fv(to.paper, paper);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    },
    free() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
