/*
  The photograph, seen only where the water has come to: first in the letters, at the end everywhere. Drawn by the graphics chip, a few steps for each point, from
  three pictures that are made once: the photograph as it lies on the page, the letters, and when each place is reached (spread.js).
*/

const PLACE = `#version 300 es
in vec2 at;
out vec2 uv;
void main() {
  uv = vec2(at.x, 1.0 - at.y);
  gl_Position = vec4(at * 2.0 - 1.0, 0.0, 1.0);
}`;

const POINT = `#version 300 es
precision highp float;
uniform sampler2D photo, letters, reached; // (reached: when, and how softly)
uniform vec2 size;     // of the whole, in px of the page
uniform float now;     // 0: only the letters; 1: everywhere
uniform float seconds;
in vec2 uv;
out vec4 colour;

// No more light than this in a letter that isn't open yet: 4.5 : 1 on the paper, whatever the photograph has there
const float LIGHTEST = 0.135;

void main() {
  vec2 comes = texture(reached, uv).rg;
  float when = comes.r;
  float softly = comes.g;
  float since = now * 1.24 - 0.04 - when;
  float isOpen = smoothstep(-0.036, mix(0.03, 0.17, softly), since);
  float isLetter = texture(letters, uv).a;
  // The water's edge, and how far behind it all lies still
  float still = smoothstep(0.0, 0.2, since);
  float stirred = 1.0 - still;

  vec2 p = uv * size;
  vec2 sway = vec2(sin(p.y / 23.0 + seconds * 1.1) + sin(p.y / 11.0 - seconds * 0.7 + p.x / 31.0), sin(p.x / 27.0 - seconds * 0.9) + sin(p.x / 13.0 + seconds * 0.8 + p.y / 29.0));
  // What lies under the edge of water is seen a little beside where it is
  vec2 step_ = 3.0 / size;
  vec2 slope = vec2(texture(reached, uv + vec2(step_.x, 0.0)).r - texture(reached, uv - vec2(step_.x, 0.0)).r, texture(reached, uv + vec2(0.0, step_.y)).r - texture(reached, uv - vec2(0.0, step_.y)).r);
  float rim = isOpen * (1.0 - smoothstep(0.0, 0.07, since)) * (1.0 - softly);
  vec2 seen = p + sway * 1.6 * stirred + slope * 55.0 * rim;
  vec3 c = texture(photo, clamp(seen / size, 0.0, 1.0)).rgb;

  // In the letters its colours are fuller, and none of them is light
  vec3 full = pow(max(vec3(0.0), mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 1.4)) * vec3(1.06, 1.0, 0.9), vec3(2.2));
  float light = dot(full, vec3(0.2126, 0.7152, 0.0722)) + 0.0001;
  vec3 deep = pow(full * LIGHTEST * (1.0 - exp(-light * 1.5 / LIGHTEST)) / light, vec3(1.0 / 2.2));
  // (what comes softly is pale at first, and not dark: only its letters are)
  c = mix(c, deep, stirred * mix(1.0, isLetter, softly));

  float a = max(isLetter, isOpen);
  colour = vec4(c * a, a);
}`;

function shader(gl, kind, text) {
  const made = gl.createShader(kind);
  gl.shaderSource(made, text);
  gl.compileShader(made);
  if (!gl.getShaderParameter(made, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(made));
  return made;
}

function picture(gl, program, name, unit, fill) {
  const made = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, made);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  for (const way of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, way, gl.LINEAR);
  fill();
  gl.uniform1i(gl.getUniformLocation(program, name), unit);
  return made;
}

/**
 * canvas:   where it is drawn;  width, height: how large it lies on the page
 * photo, letters: a canvas each, as large as this one;  reached: { at, w, h }, from spread()
 * Gives { draw(now, seconds), end() }, or null where the browser can't.
 */
export function water(canvas, { width, height, photo, letters, reached }) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, PLACE));
  gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, POINT));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, 'at');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const pictures = [
    picture(gl, program, 'photo', 0, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo)),
    picture(gl, program, 'letters', 1, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, letters)),
    picture(gl, program, 'reached', 2, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, reached.w, reached.h, 0, gl.RG, gl.FLOAT, reached.at)),
  ];
  gl.uniform2f(gl.getUniformLocation(program, 'size'), width, height);
  const [now, seconds] = ['now', 'seconds'].map((name) => gl.getUniformLocation(program, name));
  gl.viewport(0, 0, canvas.width, canvas.height);
  return {
    draw(share, time) {
      gl.uniform1f(now, share);
      gl.uniform1f(seconds, time);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    // (the pictures are large, and the browser would keep them for a while)
    end() {
      pictures.forEach((one) => gl.deleteTexture(one));
      gl.deleteProgram(program);
    },
  };
}
