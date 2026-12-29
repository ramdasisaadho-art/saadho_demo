/*
  How warm everything is, for as long as the page is open: kept apart from the pictures that show it, so that the sheet of the giving shows the
  photograph just as one left it, and the page shows afterwards what was given.

    const warmth = createWarmth();
    const picture = warmth.of('winter');      // { gone(now): [first, back, whole], touch, … } of one photograph
    picture.go('first', { ms: 4600 });        // that going of the warmth begins (maps/make.mjs says what each is)
    picture.touch(x, y, wide, now)            // a hand lies there: in parts of the photograph; wide: how large, likewise

  A touch is heat in a small grid laid over the photograph: it goes on into what lies beside it, sooner through what is light than over an edge, and
  cools within about twenty seconds.
*/
const GOINGS = ['first', 'back', 'whole'];
/** Slower and slower, as heat goes. */
const spreads = (t) => 1 - (1 - t) ** 1.7;
/** …and from rest to rest. */
const swells = (t) => t * t * (3 - 2 * t);

const WIDE = 72;
const COOLS_MS = 15000;
const HOLDS_MS = 2500;
const NOTHING = 0.004;

/** How easily heat goes from place to place of a photograph. */
function wayThrough(image, high) {
  const canvas = Object.assign(document.createElement('canvas'), { width: WIDE, height: high });
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  pen.drawImage(image, 0, 0, WIDE, high);
  const { data } = pen.getImageData(0, 0, WIDE, high);
  return Float32Array.from({ length: WIDE * high }, (_, i) => (data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11) / 255);
}

function createField(image) {
  const high = Math.round((WIDE * image.naturalHeight) / image.naturalWidth);
  const light = wayThrough(image, high);
  let heat = new Float32Array(WIDE * high);
  let next = new Float32Array(WIDE * high);
  const field = { wide: WIDE, high, bytes: new Uint8Array(WIDE * high), turn: 0, isWarm: false };
  let last = 0;
  let hand = null;
  let touchedAt = -Infinity;
  return {
    field,
    get isWarm() { return field.isWarm || hand !== null; },
    touch(x, y, wide, now) {
      if (!hand && !field.isWarm) last = now;
      hand = { x: x * WIDE, y: y * high, wide: wide * WIDE, since: hand?.since ?? now };
      touchedAt = now;
    },
    leave() { hand = null; },
    step(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!this.isWarm || dt <= 0) return;
      if (hand) {
        touchedAt = now;
        // The longer it lies there, the further it warms
        const r = hand.wide * (1 + 0.5 * swells(Math.min(1, (now - hand.since) / 2600)));
        for (let y = Math.max(0, Math.floor(hand.y - r)); y <= Math.min(high - 1, hand.y + r); y++) for (let x = Math.max(0, Math.floor(hand.x - r)); x <= Math.min(WIDE - 1, hand.x + r); x++) {
          const near = 1 - Math.hypot(x + 0.5 - hand.x, y + 0.5 - hand.y) / r;
          if (near > 0) heat[y * WIDE + x] += (1.05 - heat[y * WIDE + x]) * Math.min(1, dt * 7 * near * (0.45 + light[y * WIDE + x]));
        }
      }
      const keeps = now - touchedAt < HOLDS_MS ? 1 : Math.exp((-dt * 1000) / COOLS_MS);
      let most = 0;
      for (let y = 0; y < high; y++) for (let x = 0; x < WIDE; x++) {
        const i = y * WIDE + x;
        const own = light[i];
        let flow = 0;
        if (x) flow += (heat[i - 1] - heat[i]) / (1 + 60 * (light[i - 1] - own) ** 2);
        if (x < WIDE - 1) flow += (heat[i + 1] - heat[i]) / (1 + 60 * (light[i + 1] - own) ** 2);
        if (y) flow += (heat[i - WIDE] - heat[i]) / (1 + 60 * (light[i - WIDE] - own) ** 2);
        if (y < high - 1) flow += (heat[i + WIDE] - heat[i]) / (1 + 60 * (light[i + WIDE] - own) ** 2);
        const now_ = (heat[i] + flow * Math.min(0.2, dt * 2.6 * (0.4 + own))) * keeps - dt * 0.004;
        next[i] = now_ > 0 ? now_ : 0;
        if (next[i] > most) most = next[i];
        field.bytes[i] = Math.min(255, next[i] * 230);
      }
      [heat, next] = [next, heat];
      field.turn++;
      field.isWarm = most > NOTHING;
    },
  };
}

function createPicture() {
  const goings = { first: null, back: null, whole: null };
  const level = (name, now) => {
    const going = goings[name];
    if (!going) return 0;
    const t = Math.min(1, Math.max(0, (now - going.at) / Math.max(1, going.ms)));
    return going.from + (going.to - going.from) * going.by(t);
  };
  return {
    field: null,
    gone: (now) => GOINGS.map((name) => level(name, now)),
    isGoing: (now) => GOINGS.some((name) => goings[name] && now < goings[name].at + goings[name].ms),
    has: (name) => goings[name] !== null,
    go(name, { ms = 0, after = 0, swell = false, to = 1 } = {}) {
      const now = performance.now();
      goings[name] = { from: level(name, now), to, at: now + after, ms, by: swell ? swells : spreads };
    },
    /** As before any warmth came. */
    cool() { GOINGS.forEach((name) => { goings[name] = null; }); },
    /** Told of the loaded photograph, it can be touched. */
    canBeTouched(image) { this.field ??= createField(image); },
    touch(...where) { this.field?.touch(...where); },
    leave() { this.field?.leave(); },
  };
}

export function createWarmth() {
  const pictures = new Map();
  return {
    of(key) {
      if (!pictures.has(key)) pictures.set(key, createPicture());
      return pictures.get(key);
    },
  };
}
