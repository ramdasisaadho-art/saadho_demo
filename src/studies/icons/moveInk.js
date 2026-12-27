import { ms, prefersReducedMotion, token } from '#lib/motion.js';

const pose = (x = 0, y = 0, s = 1, r = 0) => 'translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg) scale(' + s + ')';
const home = pose();

// Each phrase is measured in multiples of the site's settling time. Every
// gesture returns to the resting drawing. Reduced motion keeps only a fade.
export function moveInk(svg, name) {
  const beat = ms('--dur-settle');
  const smooth = token('--ease-bloom'),
    calm = token('--ease-tone');
  const animations = [];
  function part(strokes, frames, duration, at = 0, easing = smooth) {
    for (const key of strokes.split(',')) {
      const node = svg.querySelector('[data-stroke="' + key + '"]');
      if (node) animations.push(node.animate(frames, { duration: duration * beat, delay: at * beat, easing }));
    }
  }
  const move = (sel, transforms, duration, at, curve) =>
    part(
      sel,
      transforms.map((transform) => ({ transform })),
      duration,
      at,
      curve,
    );
  const fade = (sel, values, duration, at) =>
    part(
      sel,
      values.map((opacity) => ({ opacity })),
      duration,
      at,
      calm,
    );
  const pulse = (sel, x, y, s = 1, r = 0, duration = 1.08, at = 0) => move(sel, [home, pose(x, y, s, r), home], duration, at);
  const trace = (sel = 'trace', duration = 0.83, at = 0.075) =>
    part(
      sel,
      [
        { strokeDashoffset: 1, opacity: 0 },
        { strokeDashoffset: 0.78, opacity: 0.95, offset: 0.24 },
        { strokeDashoffset: 0, opacity: 1, offset: 0.73 },
        { strokeDashoffset: 0, opacity: 0 },
      ],
      duration,
      at,
      calm,
    );
  if (prefersReducedMotion()) {
    fade('drawing', [1, 0.52, 1], 0.66);
  } else {
    if (name.startsWith('underline-') || name.startsWith('seal-')) {
      const stamp = name.startsWith('seal-');
      if (stamp) {
        move('imprint', [home, pose(0, 1, 0.943, 2), pose(0, -0.35, 1.01, -1.8), home], 1.19);
        fade('glaze', [0.8, 0.38, 1, 0.8], 1.09);
      } else {
        move('under', ['scaleX(1)', 'scaleX(.31)', 'scaleX(1.07)', 'scaleX(1)'], 1.16);
        fade('under', [1, 0.5, 1, 1], 1.16);
        if (!name.endsWith('-facebook')) pulse('sign', 0, -1.6, 1.02, 0, 1.18);
      }
      switch (name.split('-')[1]) {
        case 'youtube':
          move('triangle', [home, pose(-0.8), pose(2, 0, 1.12), home], 1.14, 0.05);
          break;
        case 'instagram':
          move('lens', [home, pose(0, 0, 0.68), pose(0, 0, 1.06), home], 1.05, 0.06);
          pulse('flash', 0, 0, 1.45, 0, 0.63, 0.18);
          trace('shine', 0.71, 0.19);
          break;
        case 'facebook':
          move('sign', [home, pose(0, -0.3, 1.04, -6), pose(0, -1.3, 1.04, 1.5), home], 1.23);
          trace('trace', 0.87, 0.05);
          trace('cross', 0.57, 0.36);
          break;
        case 'linkedin':
          move('dot', [home, pose(0, 1.1, 0.9), pose(0, -4, 1.12), pose(0, 0.25), home], 1.15, 0.05);
          move('arch', ['scaleY(1)', 'scaleY(.79)', 'scaleY(1.07)', 'scaleY(1)'], 1.08, 0.14);
          break;
        case 'email':
          move('flap', ['scaleY(1)', 'scaleY(-.55)', 'scaleY(-.55)', 'scaleY(1)'], 1.43, 0.017);
          move('letter', [home, pose(0, -5), pose(0, -5), home], 1.02, 0.17);
          fade('letter', [0, 1, 1, 0], 1.04, 0.17);
          pulse('body', 0, 1.1, 1, 0, 1.34);
          break;
      }
    } else
      switch (name) {
        case 'play':
          part(
            'triangle',
            [
              { opacity: 1, transform: home },
              { opacity: 0, transform: pose(0, 0, 0.52, 8) },
              { opacity: 0, transform: pose(0, 0, 0.52, 8) },
              { opacity: 1, transform: home },
            ],
            1.52,
            0,
            calm,
          );
          fade('bars', [0, 1, 1, 0], 1.2, 0.13);
          move('first,last', ['scaleY(.25)', 'scaleY(1)', 'scaleY(1)', 'scaleY(.25)'], 1.2, 0.13, calm);
          break;
        case 'theater':
          move('frame', ['scale(1,1)', 'scale(1.19,1.07)', 'scale(1.19,1.07)', 'scale(1,1)'], 1.39);
          pulse('triangle', 0.85, 0, 1.26, 0, 1.23, 0.11);
          break;
        case 'seed':
          move('husk', ['rotate(0deg)', 'rotate(78deg)', 'rotate(0deg)'], 1.48, 0, calm);
          move('kernel', [home, pose(0, 0, 0.62), pose(0, -1.7, 1.16), home], 1.32, 0.05);
          break;
        case 'quotes':
          pulse('left', -0.7, -3, 1.09, -9, 1.02);
          pulse('right', -0.7, -3, 1.09, -9, 1.02, 0.16);
          break;
        case 'leaf':
          move('blade', [home, pose(0, 0, 1.04, -12), pose(0, 0, 1.02, 4), home], 1.55, 0, calm);
          trace('trace', 1, 0.08);
          break;
        case 'voice':
          pulse('bubble', 0, -0.7, 1.07, -3, 1.17);
          move('bead', [home, pose(-3, 0, 0.86), pose(3, 0, 1.14), home], 1.33, 0, calm);
          break;
        case 'dialogue':
          pulse('hook', 0, -1, 1.19, 12, 1.13);
          move('dot', [home, pose(0, 1, 0.38), pose(0, 0.5, 1.35), home], 1.03, 0.13);
          break;
        case 'dots':
        case 'rings':
          pulse('node1', 0, 0, 1.18, 0, 0.71);
          trace();
          pulse('node2', 0.8, -0.8, 1.13, 0, 0.85, 0.23);
          pulse('node3', 0.8, 0.8, 1.13, 0, 0.85, 0.38);
          fade('texture', [0.8, 0.18, 0.8], 1.18);
          break;
        case 'box':
          move('lift', [home, pose(0, 1.2), pose(0, -4), home], 1.21);
          pulse('tray', 0, 1, 1.03, 0, 0.89, 0.15);
          fade('texture', [0.8, 0, 0.8], 1.21);
          break;
        case 'plane':
          part(
            'fly',
            [
              { transform: home, opacity: 1 },
              { transform: pose(-1.8, 1.5, 1, -4), opacity: 1, offset: 0.17 },
              { transform: pose(10, -9, 0.78, 5), opacity: 0, offset: 0.49 },
              { transform: pose(-5, 4, 0.88, -6), opacity: 0, offset: 0.5 },
              { transform: home, opacity: 1 },
            ],
            1.42,
            0,
            calm,
          );
          trace('trace', 0.79, 0.07);
          break;
        case 'bowl':
          pulse('lift', 0, -3.8, 1.04, 0, 1.22);
          pulse('cup', 0, 1.1, 1.03, -2, 0.95, 0.13);
          pulse('base', 0, 0, 0.67, 0, 0.88, 0.13);
          fade('texture', [0.8, 0, 0.8], 1.21);
          break;
        case 'forward':
          move('shaft', ['scaleX(1)', 'scaleX(1.14)', 'scaleX(1)'], 0.99);
          pulse('head', 3.2, 0, 1.02, 0, 0.99);
          fade('texture', [0.8, 0.24, 0.8], 1);
          break;
        case 'step':
          pulse('back', 3.4, 0, 1, 0, 0.85);
          pulse('front', 3.4, 0, 1, 0, 0.85, 0.1);
          fade('texture', [0.8, 0.12, 0.8], 1.04);
          break;
        case 'down':
          move('fold', ['rotate(0deg)', 'rotate(180deg)', 'rotate(180deg)', 'rotate(0deg)'], 1.52, 0, calm);
          break;
        case 'search':
          move('glass', [home, pose(-1, 1, 1.04, -9), pose(2, -1, 1.03, 4), home], 1.32);
          trace('trace', 0.83, 0.1);
          break;
        case 'narrow':
          for (let n = 0; n < 3; n++) move('line' + n, ['scaleX(1)', 'scaleX(' + [0.64, 1.12, 0.73][n] + ')', 'scaleX(1)'], 1.11, 0.11 * n);
          fade('texture', [0.8, 0.15, 0.8], 1.32);
          break;
        case 'close':
          pulse('left', 0, 0, 0.87, 45, 1.18);
          pulse('right', 0, 0, 0.87, -45, 1.18);
          fade('texture', [0.8, 0, 0.8], 1.13);
          break;
        case 'save':
          move('drawing', [home, pose(0, 2.6, 0.96), pose(0, -0.6, 1.04), home], 1.23);
          move('paint', ['scaleY(.01)', 'scaleY(1)', 'scaleY(1)', 'scaleY(.01)'], 1.32, 0.03);
          if (!svg.closest('[aria-pressed=true]')) fade('paint', [0, 0.85, 0.85, 0], 1.32, 0.03);
          break;
        case 'send':
          pulse('launch', 2.4, -2.8, 1.04, -6, 1.23);
          trace();
          break;
        case 'link':
          pulse('upper', 2.2, -2.2, 1, 0, 1.07);
          pulse('lower', -2.2, 2.2, 1, 0, 1.07);
          move('catch', [home, pose(0, 0, 0.82, 15), home], 1.05);
          fade('texture', [0.8, 0.1, 0.8], 1.08);
          break;
        case 'tick':
          trace('trace', 1, 0.03);
          move('drawing', [home, pose(0, 1, 0.84), pose(0, -1, 1.09), home], 1.18);
          break;
        case 'again':
          move('turn', ['rotate(0deg)', 'rotate(360deg)'], 1.24, 0, calm);
          break;
        case 'exit':
          pulse('leave', 4.6, 0, 1, 0, 1.11);
          pulse('door', -1.3, 0, 1, 0, 1.1);
          break;
      }
  }
  return animations;
}
