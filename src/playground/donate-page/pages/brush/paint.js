import { colourOf, mixed } from '#components/ink/colour.js';
import { token } from '#lib/motion.js';
import { FRAGMENT, PLACES, VERTEX } from './paint.glsl.js';

const compiled = (gl, kind, source) => {
  const shader = gl.createShader(kind);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
};

const part = (colour) => colour.map((n) => n / 255);

/**
 * A brush for one canvas; null where the browser can't paint so.
 *
 *   const brush = createBrush(canvas);
 *   brush.hold({ width, height, along: (s) => [middle, half, ink], sets, isDown, seed });   // the stroke in this room, px
 *   brush.lay(front, wet);                                                                 // as it is when the brush has come so far
 *   brush.leave();
 */
export function createBrush(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram();
  gl.attachShader(program, compiled(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compiled(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(program, 'corner'));
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'corner'), 2, gl.FLOAT, false, 0, 0);
  const places = new Map();
  const place = (name) => places.get(name) ?? places.set(name, gl.getUniformLocation(program, name)).get(name);

  const clay = colourOf(token('--clay-600'));
  gl.uniform3fv(place('clay'), part(clay));
  gl.uniform3fv(place('deep'), part(mixed(colourOf(token('--clay-700')), colourOf(token('--shade')), 0.2)));
  gl.uniform3fv(place('thin'), part(mixed(clay, colourOf(token('--clay-500')), 0.85)));

  return {
    hold({ width, height, along, sets, isDown, seed }) {
      const fine = Math.min(2, Math.max(1.5, devicePixelRatio));
      canvas.width = Math.round(width * fine);
      canvas.height = Math.round(height * fine);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const way = Array.from({ length: PLACES }, (_, i) => along(i / (PLACES - 1)));
      gl.uniform3fv(place('way'), way.flat());
      gl.uniform1f(place('widest'), Math.max(...way.map(([, half]) => half)));
      gl.uniform2f(place('room'), width, height);
      gl.uniform1f(place('fine'), fine);
      gl.uniform1i(place('isDown'), isDown ? 1 : 0);
      gl.uniform1f(place('sets'), sets);
      gl.uniform1f(place('seed'), seed);
    },
    lay(front, wet) {
      gl.uniform1f(place('front'), front);
      gl.uniform1f(place('wet'), wet);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    leave() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
