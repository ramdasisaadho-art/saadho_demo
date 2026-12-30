/*
  The thread itself: cotton, red with yellow in it, as the sacred thread (mauli) in the photograph is dyed. A long strip of it is spun once,
  and laid along a way in small pieces, so that it bends with it. All it needs is a canvas; where it lies is way.js's.
*/

// The dye, taken from the thread in the photograph, in its light, itself and in its shade
const RED = [[238, 84, 58], [212, 44, 32], [146, 24, 20]];
const YELLOW = [[255, 220, 112], [243, 188, 52], [204, 130, 30]];

const LENGTH = 720;   // px of thread that are spun, before it begins again
const ROOM = 3;       // the strip is as many threads high: hairs stand off it
const FINE = 3;       // pixels of the strip to one of the page
const STEP = 1.25;    // px of way to one piece

/** The same numbers each time, so that the thread is the same thread. */
function dice(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A line that wanders between -1 and 1 and comes back to where it began: `every` px a turn. */
function wander(throwOne, every) {
  const n = Math.round(LENGTH / every);
  const at = Array.from({ length: n }, () => throwOne() * 2 - 1);
  return (u) => {
    const p = ((u / LENGTH) * n + n * 4) % n;
    const i = Math.floor(p);
    const t = p - i;
    const s = t * t * (3 - 2 * t);
    return at[i % n] * (1 - s) + at[(i + 1) % n] * s;
  };
}

const mix = (a, b, t) => a + (b - a) * t;
const clamp = (n) => Math.min(1, Math.max(0, n));

/** Spins the strip for a thread `width` px thick. */
function spin(width) {
  const throwOne = dice(11);
  const strip = document.createElement('canvas');
  strip.width = LENGTH * FINE;
  strip.height = Math.round(width * ROOM * FINE);
  const ctx = strip.getContext('2d');
  const { width: W, height: H } = strip;
  const picture = ctx.createImageData(W, H);
  const middle = H / 2;
  const half = (width * FINE) / 2;
  const top = wander(throwOne, 7);
  const foot = wander(throwOne, 9);
  const sways = wander(throwOne, 23);
  const plump = wander(throwOne, 46);
  // The fibres: fine lines that go round the thread as it is twisted
  const fibres = Array.from({ length: 9 }, () => wander(throwOne, 5 + throwOne() * 9));

  // Where it was dipped in yellow: short lengths, never evenly, some only round half of it
  const dips = [];
  for (let u = 6; u < LENGTH - 14;) {
    const long = width * (0.7 + throwOne() * 1.5);
    dips.push({ from: u, to: u + long, side: throwOne() < 0.45 ? (throwOne() < 0.5 ? -1 : 1) : 0 });
    u += long + width * (1.6 + throwOne() * 4.2);
  }

  for (let x = 0; x < W; x++) {
    const u = x / FINE;
    const fat = 1 + plump(u) * 0.1;
    const lies = sways(u) * width * 0.06 * FINE;
    const up = half * fat * (0.93 + top(u) * 0.09);
    const down = half * fat * (0.93 + foot(u) * 0.09);
    const near = dips.filter((d) => u > d.from - width && u < d.to + width);
    for (let y = 0; y < H; y++) {
      const off = y + 0.5 - middle - lies;
      const v = off < 0 ? off / up : off / down;
      const alpha = clamp((1 - Math.abs(v)) * half * 0.62 + 0.18);
      if (Math.abs(v) > 1.25 || alpha <= 0) continue;
      const lane = (v + 1) * 4;
      const fibre = fibres[Math.min(8, Math.max(0, Math.round(lane)))](u + v * width * 0.9);
      let yellow = 0;
      for (const { from, to, side } of near) {
        const frays = fibre * width * 0.34 + v * width * 0.28;
        const along = clamp((u - from + frays) / 1.1) * clamp((to - u + frays) / 1.1);
        const across = side ? clamp((v * side + 0.25 + fibre * 0.3) * 2.4) : 1;
        yellow = Math.max(yellow, along * across);
      }
      // Round, and of two strands that go about each other
      const twist = Math.sin(((u / (width * 2.1)) * 2 - v * 0.75) * Math.PI);
      const groove = Math.exp(-((twist / 0.34) ** 2)) * 0.26;
      const light = clamp(0.62 - v * v * 0.5 + fibre * 0.17 - groove + 0.06);
      const p = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) {
        const red = light > 0.5 ? mix(RED[1][c], RED[0][c], (light - 0.5) * 1.7) : mix(RED[2][c], RED[1][c], light * 2);
        const gold = light > 0.5 ? mix(YELLOW[1][c], YELLOW[0][c], (light - 0.5) * 1.7) : mix(YELLOW[2][c], YELLOW[1][c], light * 2);
        picture.data[p + c] = mix(red, gold, yellow);
      }
      picture.data[p + 3] = alpha * 255;
    }
  }
  ctx.putImageData(picture, 0, 0);

  // A few hairs that stand off it
  ctx.lineCap = 'round';
  for (let u = 8; u < LENGTH - 12; u += 9 + throwOne() * 26) {
    const side = throwOne() < 0.5 ? -1 : 1;
    const long = (3 + throwOne() * 6) * FINE;
    const from = u * FINE;
    ctx.lineWidth = FINE * (0.28 + throwOne() * 0.22);
    ctx.strokeStyle = `rgba(${RED[throwOne() < 0.6 ? 1 : 0].join()}, ${0.35 + throwOne() * 0.3})`;
    ctx.beginPath();
    ctx.moveTo(from, middle + side * half * 0.7);
    ctx.quadraticCurveTo(from + long * 0.5, middle + side * half * (1.2 + throwOne() * 0.5), from + long, middle + side * half * (1.1 + throwOne() * 1.1));
    ctx.stroke();
  }
  return strip;
}

/**
 * A thread `width` px thick, to be laid on canvases.
 *
 *   const strand = makeStrand(5);
 *   strand.lay(ctx, way, { from, to, crossings, tip, begins });
 *
 * way: points STEP apart, `{ x, y, a, s, w, lift }`: where, which way it goes, how far along the thread, how thick (1), how high over the paper (px)
 * crossings: where it lies over itself (way.js, crossingsOf);  tip: whether `to` is its loose end
 * begins: over so many pieces it comes out of what is under it (his fingers)
 */
export function makeStrand(width) {
  const strip = spin(width);
  const high = width * ROOM;

  const pieces = (ctx, way, from, to, begins = 0) => {
    const back = ctx.getTransform();
    for (let i = from; i < to; i++) {
      const { x, y, a, s, w } = way[i];
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      ctx.globalAlpha = i < begins ? (i + 1) / begins : 1;
      ctx.setTransform(back.a * cos, back.a * sin, -back.a * sin, back.a * cos, back.a * x + back.e, back.a * y + back.f);
      const u = ((s % LENGTH) + LENGTH) % LENGTH;
      const long = Math.min(STEP + 0.5, LENGTH - u);
      ctx.drawImage(strip, u * FINE, 0, long * FINE, strip.height, -0.25, (-high * w) / 2, long, high * w);
    }
    ctx.setTransform(back);
    ctx.globalAlpha = 1;
  };

  const line = (ctx, way, from, to, off = 0) => {
    ctx.beginPath();
    for (let i = from; i <= to; i += 2) {
      const { x, y, lift } = way[Math.min(i, to)];
      ctx.lineTo(x + off * (0.5 + lift * 0.35), y + off * (1 + lift));
    }
    const { x, y, lift } = way[to];
    ctx.lineTo(x + off * (0.5 + lift * 0.35), y + off * (1 + lift));
  };

  return {
    lay(ctx, way, { from = 0, to = way.length - 1, crossings = [], tip = false, begins = 0 }) {
      if (to - from < 2 + begins) return;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'butt';
      // Its shadow, so light that one hardly sees it
      for (const [wide, dark] of [[2.5, 0.028], [1.7, 0.04], [1.05, 0.06]]) {
        line(ctx, way, from + begins, to, 2.2);
        ctx.lineWidth = width * wide;
        ctx.strokeStyle = `rgba(92, 48, 22, ${dark})`;
        ctx.stroke();
      }
      pieces(ctx, way, from, to, begins);
      for (const { on: i, by } of crossings) {
        if (by > to) continue;
        const reach = (px) => [Math.max(from, i - Math.round(px / STEP)), Math.min(to, i + Math.round(px / STEP))];
        for (const [px, wide, dark] of [[width * 1.5, 1.75, 0.1], [width * 1.15, 1.45, 0.16], [width * 0.8, 1.2, 0.2]]) {
          line(ctx, way, ...reach(px), 0.8);
          ctx.lineWidth = width * wide;
          ctx.strokeStyle = `rgba(84, 18, 10, ${dark})`;
          ctx.stroke();
        }
        pieces(ctx, way, ...reach(width * 2));
      }
      if (tip) this.end(ctx, way[to]);
    },

    /** Its loose end: the fibres come apart. */
    end(ctx, { x, y, a, w }) {
      const throwOne = dice(5);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const at = (i / 8 - 0.5) * width * w * 0.8;
        const long = width * (0.7 + throwOne() * 1.1);
        ctx.lineWidth = width * 0.17;
        ctx.strokeStyle = `rgb(${(i % 4 === 1 ? YELLOW : RED)[i % 3 ? 1 : 0].join()})`;
        ctx.beginPath();
        ctx.moveTo(-1.5, at);
        ctx.quadraticCurveTo(long * 0.6, at, long, at * (1.3 + throwOne()));
        ctx.stroke();
      }
      ctx.restore();
    },
  };
}

export { STEP };
