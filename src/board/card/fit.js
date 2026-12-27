/*
  Where the screens stand in the room there is, each drawn as large as it fits. All in px, of the page or, of a screen itself, of its own window.
*/
export const GAP = 20;
/** The line under a screen that says its name. */
export const NAME = 30;
/** What is taller than fits is drawn no smaller than this, and is gone through: beside others, or alone. */
const LEAST = 0.42;
const LEAST_ALONE = 0.62;
/** A phone's window is made less small than a laptop's, so that all three can be read. */
const share = (wide) => wide ** 0.55;

/** The scales of some screens in one row, and none wider than `width` together. */
function inRow(screens, width, height) {
  const least = screens.length > 1 ? LEAST : LEAST_ALONE;
  const most = screens.map(({ wide, tall, isWhole }) => Math.min(1, Math.max(height / tall, isWhole ? 0 : least)));
  const across = width - GAP * (screens.length - 1);
  // The common measure is made larger until they fill the width, or each is as large as it may be
  const widths = (by) => screens.map(({ wide }, i) => Math.min(most[i] * wide, by * share(wide)));
  const sum = (all) => all.reduce((a, b) => a + b, 0);
  let [low, high] = [0, width];
  for (let i = 0; i < 30; i++) {
    const middle = (low + high) / 2;
    if (sum(widths(middle)) > across) high = middle;
    else low = middle;
  }
  return widths(low).map((one, i) => one / screens[i].wide);
}

/** One row, standing on one line: [{ room, x, y, scale, tall }], and how much of the height it takes. */
function row(screens, scales, width, height) {
  const talls = screens.map(({ tall }, i) => Math.min(tall, height / scales[i]));
  const high = Math.max(...talls.map((tall, i) => tall * scales[i]));
  const long = screens.reduce((sum, { wide }, i) => sum + wide * scales[i], GAP * (screens.length - 1));
  let x = (width - long) / 2;
  const places = screens.map(({ room, wide }, i) => {
    const place = { room, x, y: high - talls[i] * scales[i], scale: scales[i], tall: talls[i] };
    x += wide * scales[i] + GAP;
    return place;
  });
  return { places, high: high + NAME };
}

const areaOf = (screens, { places }) => places.reduce((sum, { room, scale, tall }) => sum + screens.find((one) => one.room === room).wide * tall * scale * scale, 0);

/**
 * screens: [{ room, wide, tall, isWhole: a window with an end, always seen whole }], the narrowest first
 * Returns { phone: { x, y, scale, tall: how much of it is seen } }. Three that are flat stand in two rows, the laptop's under the others: they are larger so.
 */
export function fit(screens, { width, height }) {
  const one = height - NAME;
  const ways = [row(screens, inRow(screens, width, one), width, one)];
  if (screens.length === 3) {
    const [phone, tablet, laptop] = screens;
    const upper = [phone, tablet];
    const over = Math.max(phone.tall, tablet.tall);
    const scale = Math.min(1, (width - GAP) / (phone.wide + tablet.wide), width / laptop.wide, (height - 2 * NAME) / (over + laptop.tall));
    const [first, second] = [row(upper, [scale, scale], width, over * scale), row([laptop], [scale], width, laptop.tall * scale)];
    ways.push({ places: [...first.places, ...second.places.map((place) => ({ ...place, y: place.y + first.high }))], high: first.high + second.high });
  }
  const best = ways.reduce((a, b) => (areaOf(screens, b) > areaOf(screens, a) ? b : a));
  const top = Math.max(0, (height - best.high) / 2);
  return Object.fromEntries(best.places.map(({ room, ...place }) => [room, { ...place, y: place.y + top }]));
}
