import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { HandsView } from './HandsView.jsx';
import { TREE } from './photos.js';
import { FRAGMENT, VERTEX } from './swing.glsl.js';
import './hands-swing.css';

/** What hangs in the tree: a small bell high up, the bell on the long string, the drum (swing.glsl.js). Each swings in its own time, in seconds, as far as it goes. */
const THINGS = [
  { at: [0.603, 0.0, 0.335, 0.034], takes: 1.35, goes: 0.075 },
  { at: [0.243, 0.02, 0.685, 0.03], takes: 2.1, goes: 0.05 },
  { at: [0.148, 0.0, 0.37, 0.1], takes: 1.6, goes: 0.06 },
];
/** They come to rest after about so long, in seconds. */
const RESTS = 1.5;
const LASTS = 7;

function painterOf(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, alpha: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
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
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0);
  const place = (name) => gl.getUniformLocation(program, name);
  return {
    photo(img) {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
      gl.uniform1f(place('high'), img.naturalHeight / img.naturalWidth);
      gl.uniform4fv(place('things'), THINGS.flatMap(({ at }) => at));
    },
    draw(angles) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1fv(place('angles'), angles);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    free: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}

/** He ties a bell to the tree; as one comes to it the others swing, and slowly come to rest. */
export function HandsSwing({ className }) {
  const view = useRef(null);
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    if (prefersReducedMotion()) return undefined;
    let frame = 0;
    let painter = null;
    const img = view.current.querySelector('img');
    const seen = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      await img.decode().catch(() => {});
      const { offsetWidth: w, offsetHeight: h } = el;
      const by = Math.min(devicePixelRatio, 2, img.naturalWidth / w);
      [el.width, el.height] = [Math.round(w * by), Math.round(h * by)];
      painter = painterOf(el);
      if (!painter) return;
      painter.photo(img);
      let begun = null;
      const step = (time) => {
        begun ??= time;
        const t = (time - begun) / 1000;
        // It begins without a jerk
        painter.draw(THINGS.map(({ takes, goes }) => goes * Math.sin((2 * Math.PI * t) / takes) * Math.min(1, t * 2) * Math.exp(-t / RESTS)));
        el.dataset.swings = '';
        if (t < LASTS) frame = requestAnimationFrame(step);
        else delete el.dataset.swings;
      };
      frame = requestAnimationFrame(step);
    }, { threshold: 0.45 });
    seen.observe(view.current);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      painter?.free();
    };
  }, []);
  return (
    <HandsView ref={view} className={className} photo={TREE} sizes="(min-width: 861px) 80vw, 180vw">
      <canvas ref={canvas} className="hands-swing" aria-hidden="true" />
    </HandsView>
  );
}
