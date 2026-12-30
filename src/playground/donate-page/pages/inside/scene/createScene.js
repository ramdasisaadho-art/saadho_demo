import { prefersReducedMotion } from '#lib/motion.js';
import { between, drawPhoto, framed, goingIn, outline, setFigures, widestStroke } from './draw.js';
import { SCENES } from './scenes.js';

/*
  The scene over the giving, on a canvas, and what moves in it. Each of its movements is a number that goes from 0 to 1:

    open     one goes through the outline of the thing, and stands among those in it
    sum      the paper closes round them, until only the figures of the amount are left open
    roll     another amount: the figures that change roll on, those in them stay
    other    another cause: its people come by light
    go       it is given: one goes in through a stroke of a figure, and they are whole

  Reduced motion: none of it travels, what comes comes by light.
*/
const TIMES = { open: 2200, sum: 1000, roll: 560, other: 700, go: 1900 };
const EASES = {
  open: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  sum: (t) => 1 - (1 - t) ** 3,
  roll: (t) => 1 - (1 - t) ** 4,
  other: (t) => t,
  go: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
};
const smooth = (from, to, t) => {
  const s = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return s * s * (3 - 2 * s);
};

const LOADED = new Map();
/** The photographs are asked for as soon as somebody is about to give. */
export function loadScene(cause) {
  const { thing, people } = SCENES[cause];
  return Promise.all([thing, people].map(({ src }) => {
    if (!LOADED.has(src)) {
      const image = new Image();
      image.src = src;
      LOADED.set(src, image.decode().then(() => image));
    }
    return LOADED.get(src);
  }));
}

/** canvas: as large as the scene ever is;  band: what stands where it is seen while one writes */
export function createScene(canvas, band) {
  const ctx = canvas.getContext('2d');
  const layer = document.createElement('canvas');
  const over = layer.getContext('2d');
  const now = { open: 0, sum: 0, roll: 1, other: 1, go: 0 };
  const running = new Map();
  let [cause, before, text, was] = [null, null, '', ''];
  let images = {};
  let frame = 0;
  let [W, H, B, scale] = [0, 0, 0, 1];
  let look;
  let stroke;
  let room;

  const font = (size) => `${look.weight} ${size}px ${look.family}`;

  function measure() {
    const css = getComputedStyle(canvas);
    [W, H, B] = [canvas.offsetWidth, canvas.offsetHeight, band.offsetHeight];
    scale = Math.min(devicePixelRatio, 2.5);
    look = { family: css.fontFamily, weight: css.fontWeight, paper: css.getPropertyValue('--inside-paper'), tone: css.getPropertyValue('--inside-tone') };
    room = { left: parseFloat(css.getPropertyValue('--hp-pad')), right: parseFloat(css.getPropertyValue('--inside-close')) };
    for (const one of [canvas, layer]) [one.width, one.height] = [Math.round(W * scale), Math.round(H * scale)];
    stroke = null;
    draw();
  }

  function people(key, alpha) {
    const { people: who } = SCENES[key];
    const image = images[key]?.[1];
    if (!image || !alpha) return;
    const near = framed(who, who.band, W, B);
    const whole = framed(who, W / H > 1.5 ? who.wide : who.whole, W, H);
    ctx.globalAlpha = alpha;
    // (it is there before one is, so that it lies under all that opens)
    drawPhoto(ctx, image, who, between(near, whole, smooth(0, 0.62, now.go)));
    ctx.globalAlpha = 1;
  }

  function figures(target, string, turned, comes, other, isStill) {
    const { size, items, y } = setFigures(target, string, font, { W, H: B, ...room });
    target.font = font(size);
    for (const { sign, x, from } of items) {
      const stays = other[other.length - from] === sign;
      // One after another, the last figure first
      const t = stays ? 1 : smooth(0, 1, Math.min(1, Math.max(0, turned * 1.5 - from * 0.09)));
      if (!comes && (stays || t === 1)) continue;
      if (isStill) target.globalAlpha = comes ? t : 1 - t;
      target.fillText(sign, x, isStill ? y : y + (comes ? 1 - t : -t) * size);
    }
    target.globalAlpha = 1;
  }

  function draw() {
    if (!W || !cause) return;
    const isStill = prefersReducedMotion();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (now.other < 1 && before) people(before, 1);
    people(cause, now.other);
    const inFigures = now.sum * (1 - now.go);
    if (inFigures > 0) {
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = smooth(0, 0.75, now.sum) * (1 - smooth(0.2, 0.9, now.go));
      ctx.fillStyle = look.tone;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    const thing = images[cause]?.[0];
    if (now.open < 1 && thing) {
      const { thing: what } = SCENES[cause];
      const at = goingIn(what, W, B, isStill ? 0 : now.open);
      over.setTransform(scale, 0, 0, scale, 0, 0);
      over.clearRect(0, 0, W, H);
      over.globalAlpha = isStill ? 1 - now.open : 1;
      drawPhoto(over, thing, what, at);
      over.globalAlpha = 1;
      if (!isStill) {
        over.globalCompositeOperation = 'destination-out';
        over.globalAlpha = smooth(0.06, 0.42, now.open);
        outline(over, what.shape, at);
        over.fill();
        over.globalAlpha = 1;
        over.globalCompositeOperation = 'source-over';
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(layer, 0, 0);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    }

    if (inFigures <= 0 || !text) return;
    over.setTransform(scale, 0, 0, scale, 0, 0);
    over.clearRect(0, 0, W, H);
    over.fillStyle = look.paper;
    over.fillRect(0, 0, W, H);
    over.globalCompositeOperation = 'destination-out';
    over.save();
    if (!isStill) {
      stroke ??= widestStroke(text, font, { W, H: B, ...room });
      const out = now.go || 1 - now.sum;
      const high = now.go ? H : B;
      // So near that the stroke is wider than all there is to see
      const most = (Math.max(W, high) * 1.5) / stroke.side;
      const k = most ** out;
      const done = (k - 1) / (most - 1);
      over.translate(stroke.x + (W / 2 - stroke.x) * done, stroke.y + (high / 2 - stroke.y) * done);
      over.scale(k, k);
      over.translate(-stroke.x, -stroke.y);
    }
    if (now.roll < 1) {
      over.beginPath();
      over.rect(0, 0, W, B);
      over.clip();
      figures(over, was, now.roll, false, text, isStill);
    }
    figures(over, text, now.roll, true, was, isStill);
    over.restore();
    over.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = isStill ? inFigures : 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(layer, 0, 0);
    ctx.globalAlpha = 1;
  }

  function step(time) {
    for (const [name, one] of running) {
      one.start ??= time;
      const t = Math.min(1, Math.max(0, (time - one.start - one.after) / one.ms));
      now[name] = one.from + (one.to - one.from) * EASES[name](t);
      if (t === 1) running.delete(name);
    }
    draw();
    frame = running.size ? requestAnimationFrame(step) : 0;
  }

  function go(name, to, { after = 0, from = now[name] } = {}) {
    now[name] = from;
    if (from === to) return running.delete(name);
    running.set(name, { from, to, after, ms: prefersReducedMotion() ? 400 : TIMES[name] });
    frame ||= requestAnimationFrame(step);
  }

  const set = (values) => {
    Object.keys(values).forEach((name) => running.delete(name));
    Object.assign(now, values);
  };

  return {
    measure,
    /** From the start: the thing itself, whole, and then one goes in; or among them at once. */
    begin(key, isIn) {
      [cause, before, text, was] = [key, null, '', ''];
      set({ open: isIn ? 1 : 0, sum: 0, roll: 1, other: 1, go: 0 });
      draw();
      loadScene(key).then((loaded) => {
        images = { ...images, [key]: loaded };
        if (cause !== key) return;
        draw();
        if (!isIn) go('open', 1, { after: 520 });
      });
    },
    /** Another cause. With figures there, its people come into them; without, one goes through its thing. */
    turnTo(key) {
      if (key === cause) return;
      loadScene(key).then((loaded) => {
        images = { ...images, [key]: loaded };
        if (key === cause) return;
        [before, cause] = [cause, key];
        if (now.sum > 0 || prefersReducedMotion()) go('other', 1, { from: 0 });
        else {
          before = null;
          go('open', 1, { from: 0, after: 260 });
        }
      });
    },
    /** The amount, as it is written; '' while there is none. */
    write(next) {
      if (next === text) return;
      if (!next) return go('sum', 0);
      const isFirst = !text || now.sum === 0;
      [was, text, stroke] = [isFirst ? next : text, next, null];
      if (isFirst) set({ roll: 1 });
      else go('roll', 1, { from: 0 });
      go('sum', 1);
    },
    /** It is given. */
    give() {
      set({ open: 1, roll: 1, sum: 1 });
      go('go', 1, { after: 200 });
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
