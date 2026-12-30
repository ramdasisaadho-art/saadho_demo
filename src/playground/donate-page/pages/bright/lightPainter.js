import { VERTEX, WAYS } from './light.glsl.js';

/*
  Paints a photograph onto its ground with light (light.glsl.js), into a canvas that is there only while it is painted: before, the ground is the
  page's, and after, the photograph is its own <img>. One graphics context does all the pictures of the page, one after another or at once.

    const sheet = await layOut(img, { width, way });        ahead of time: the photograph, at the size it is drawn at, is given to the graphics card
    const stop = paint(sheet, { canvas, … });               and then painted; `stop` ends it early
    sheet.lift();                                           once it is done
  Where a browser can't, layOut gives null, and the photograph comes up by its light alone.
*/

/** No wider than this in real pixels: it is seen for a moment only, and in movement */
const WIDEST = 1800;

let studio = null;

function open() {
  if (studio) return studio;
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  // Lost (a phone takes it back): the next picture opens another
  canvas.addEventListener('webglcontextlost', () => (studio = null));
  const corners = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  studio = { canvas, gl, ways: {} };
  return studio;
}

function wayOf({ gl, ways }, name) {
  if (ways[name]) return ways[name];
  const program = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, WAYS[name]]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, 'corner');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  const at = new Map();
  const uniform = (key) => at.get(key) ?? at.set(key, gl.getUniformLocation(program, key)).get(key);
  ways[name] = { program, uniform };
  return ways[name];
}

export async function layOut(img, { width, way }) {
  await img.decode();
  const wide = Math.min(WIDEST, Math.round(width), img.naturalWidth);
  const bitmap = await createImageBitmap(img, { resizeWidth: wide, resizeQuality: 'high' });
  const here = open();
  if (!here || !wayOf(here, way)) return null;
  const { gl } = here;
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  bitmap.close();
  return { here, way, texture, ratio: img.naturalWidth / img.naturalHeight, lift: () => gl.deleteTexture(texture) };
}

/**
 * canvas:  where it is painted; as large as it is drawn
 * place:   object-position, [x, y], 0 to 1;  side: 'left' | 'right', where the light comes from
 * colours: { ground, paper, gold, pale, umber }, as the page's CSS has them
 * pace:    how long and in what curve (readPace, #lib/pace.js);  onDone: told once the photograph is whole, or can't be painted on
 */
export function paint(sheet, { canvas, place, side, colours, pace, onDone }) {
  const { here: { gl, canvas: easel, ways }, way, texture, ratio } = sheet;
  const { program, uniform } = ways[way];
  const box = canvas.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio, WIDEST / box.width, 2);
  canvas.width = Math.round(box.width * scale);
  canvas.height = Math.round(box.height * scale);
  const { width, height } = canvas;
  const onto = canvas.getContext('2d', { alpha: false });
  const said = Object.entries(colours).map(([key, colour]) => [key, valuesOf(colour)]);
  let frame = 0;
  let since = null;
  function draw(now) {
    if (gl.isContextLost()) return onDone();
    // (From the first frame that is drawn: a slow start loses nothing of the way)
    since ??= now;
    const t = Math.min(1, (now - since) / pace.ms);
    if (easel.width < width) easel.width = width;
    if (easel.height < height) easel.height = height;
    gl.viewport(0, easel.height - height, width, height);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(uniform('picture'), 0);
    gl.uniform1f(uniform('t'), pace.at(t));
    gl.uniform1f(uniform('ratio'), width / height);
    gl.uniform1f(uniform('pictureRatio'), ratio);
    gl.uniform1f(uniform('side'), side === 'right' ? 1 : 0);
    gl.uniform2f(uniform('place'), ...place);
    for (const [key, value] of said) gl.uniform3f(uniform(key), ...value);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    onto.drawImage(easel, 0, 0, width, height, 0, 0, width, height);
    if (t === 1) return onDone();
    frame = requestAnimationFrame(draw);
    return undefined;
  }
  draw(performance.now());
  return () => cancelAnimationFrame(frame);
}

/** A colour as CSS writes it, in whatever way, as three numbers of 0 to 1. */
function valuesOf(colour) {
  const dot = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  dot.fillStyle = colour;
  dot.fillRect(0, 0, 1, 1);
  return [...dot.getImageData(0, 0, 1, 1).data].slice(0, 3).map((n) => n / 255);
}
