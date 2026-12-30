import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { HandsView } from './HandsView.jsx';
import { TREE } from './photos.js';
import { FRAGMENT, VERTEX } from './swing.glsl.js';
import './hands-swing.css';

/** What hangs in the tree: a small bell high up, the bell on the long string, the drum (swing.glsl.js). Each swings in its own time, in seconds, as far as it goes. */
const THINGS = [
  { at: [0.603, 0.0, 0.335, 0.034], takes: 1.35, goes: 0.11 },
  { at: [0.243, 0.02, 0.685, 0.03], takes: 2.1, goes: 0.05 },
  { at: [0.148, 0.0, 0.37, 0.1], takes: 1.6, goes: 0.08 },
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
  const corner = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const place = (name) => gl.getUniformLocation(program, name);
  return {
    /** img: the photograph, or its bitmap */
    photo(img) {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
      gl.uniform1f(place('high'), img.height / img.width);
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
    let isGone = false;
    /** Made while it is still below the window, so that nothing waits for it as one comes. */
    async function gets() {
      await img.decode().catch(() => {});
      const { offsetWidth: w, offsetHeight: h } = el;
      const by = Math.min(devicePixelRatio, 2, img.naturalWidth / w);
      const [wide, high] = [Math.round(w * by), Math.round(h * by)];
      const drawnAside = await createImageBitmap(img, { resizeWidth: wide, resizeHeight: high, resizeQuality: 'high' }).catch(() => img);
      if (isGone) return;
      [el.width, el.height] = [wide, high];
      painter = painterOf(el);
      painter?.photo(drawnAside);
      painter?.draw(THINGS.map(() => 0));
      drawnAside.close?.();
    }
    function swing() {
      if (!painter || isGone) return;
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
    }
    let isMade = null;
    const once = (act, options) => {
      const seen = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        act();
      }, options);
      seen.observe(view.current);
      return seen;
    };
    const nears = once(() => {
      isMade ??= gets();
    }, { rootMargin: '100% 0px' });
    const seen = once(() => {
      isMade ??= gets();
      isMade.then(swing);
    }, { threshold: 0.45 });
    return () => {
      isGone = true;
      nears.disconnect();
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
