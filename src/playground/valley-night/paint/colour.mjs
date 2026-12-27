/*
  Colours as a painter mixes them: OKLab, in which the way between two colours stays clean.
  A colour is [L, a, b]; LCH() makes one from lightness 0…1, strength 0….3 and hue in degrees.
*/
const linear = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
const screen = (v) => { v = Math.min(1, Math.max(0, v)); return 255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055); };

const fromLinear = ([r, g, b]) => {
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b);
  const m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b);
  const s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
};
const toLinear = ([L, a, b]) => {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
};

export const hex = (text) => fromRgb([1, 3, 5].map((i) => parseInt(text.slice(i, i + 2), 16)));
export const LCH = (L, C, h) => [L, C * Math.cos(h * Math.PI / 180), C * Math.sin(h * Math.PI / 180)];
/** Red, green, blue, 0…255 */
export const rgb = (colour) => toLinear(colour).map(screen);
export const fromRgb = (values) => fromLinear(values.map(linear));
export const toHex = (colour) => `#${rgb(colour).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
export const strengthOf = ([, a, b]) => Math.hypot(a, b);
export const hueOf = ([, a, b]) => (Math.atan2(b, a) * 180 / Math.PI + 360) % 360;

export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** The same thing in another light: [red, green, blue], 1 as it is */
export const under = (colour, light) => fromLinear(toLinear(colour).map((v, i) => v * light[i]));
/** With a lamp's light added to what it has: `day` is what the thing throws back of it */
export const lampOn = (colour, day, lamp, much) => {
  const back = toLinear(day), warm = toLinear(lamp);
  return fromLinear(toLinear(colour).map((v, i) => Math.max(0, v) + Math.max(back[i], .02) * warm[i] * much));
};

/** The thinnest coat of a colour that makes `to` of `from`: laid over something else, it lights that as much */
export function coat(from, to) {
  const a = rgb(from), b = rgb(to), alpha = clamp(1.15 * Math.max(...b.map((v, i) => (v - a[i]) / (250 - a[i]))), .01, 1);
  return [...fromRgb(a.map((v, i) => clamp(v + (b[i] - v) / alpha, 0, 255))), alpha];
}

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** 0 at a, 1 at b, soft between */
export const soft = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Tones by how light a stroke is by day: [[lightness, [L, C, h]], …], from the darkest */
export function tones(...stops) {
  const all = stops.map(([at, colour]) => [at, LCH(...colour)]);
  return (L) => {
    let i = 1;
    while (i < all.length - 1 && L > all[i][0]) i++;
    const [a, from] = all[i - 1], [b, to] = all[i];
    return mix(from, to, clamp((L - a) / (b - a)));
  };
}
