/*
  The colours of the evening: five moments, each a painting of its own. To change one, change it here and make the pictures again
  (make.mjs). A moment has its ground, which is the page's own and shows where the paper is bare, and a colour for every stroke, by
  what it is a part of (places.mjs), how light it is by day (s.L) and where it lies; null leaves the paper bare.

  Each keeps to what the day does: flat tones close to each other, no more than four in a thing; the far cold and the near warm; the
  yellow only in the trees round the hall. The light goes through depth: the valley lies in shade while the snow still has the sun.
*/
import { clamp, coat, lampOn, LCH, mix, soft, tones, under } from './colour.mjs';
import { LAMP } from './places.mjs';
import { noise, PAPER, stepsOf } from './strokes.mjs';

const across = (s) => s.x / 3600;
/** The snow peaks in the middle; those at the sides are lower, and farther */
const isMain = (s) => s.x > 1050 && s.x < 2760;
/** 1: a leaf the sun has made yellow by day; 0: one in shade */
const sunny = (s) => clamp((112 - s.h) / 24);
/** How near the horizon a cloud is: 1 on it, 0 `high` over it */
const low = (s, high) => 1 - clamp(s.up / high);
/** How much of the sky's strokes is there: little where words are read over the peaks, more at the left where nobody reads */
const sky = (s) => { const y = s.y + 110 * (1 - soft(700, 1300, s.x)); return y < 227 ? .3 * clamp((y - 101) / 126) : .3 + .7 * clamp((y - 227) / 126); };
/** And of the field, which runs out into the paper */
const foot = (s, from = 910) => 1 - soft(from, 1085, s.y);
/** What lies low in the distance melts into the air */
const melt = (s, colour, air, much, from, to) => mix(colour, air, much * soft(from, to, s.y));

/* ---------- Day: the painting as it is ---------- */
export const day = {
  ground: PAPER,
  tooth: () => [PAPER, .13],
  sky: (s) => s.isBare ? null : mix(PAPER, s.day, sky(s)),
  peaks: (s) => s.day,
  near: (s) => s.isBare ? null : mix(PAPER, s.day, foot(s)),
};

/* ---------- Late light: the day's own colours in a lower sun; the shade turns violet ---------- */
const LATE = LCH(.905, .062, 67);
export const late = {
  ground: LATE,
  tooth: ([L, a, b]) => [[Math.min(.95, L + .3), a, b], .14],
  sky(s) {
    if (s.isBare) return null;
    const cloud = s.isCool ? mix(under(s.day, [.97, .85, .87]), LCH(.77, .055, 15), .34) : mix(under(s.day, [1, .92, .74]), LCH(.89, .11, 74), .2 + low(s, 190) * .6 * (1 - .5 * across(s)));
    return mix(LATE, cloud, sky(s));
  },
  peaks: (s) => s.isBare ? LCH(.94, .064, 78) : s.C > .06 ? mix(under(s.day, [1.05, .85, .58]), LCH(.785, .15, 62), .45) : under(s.day, s.isCool ? [.93, .79, .93] : [1.02, .91, .72]),
  hills: (s) => under(s.day, s.isCool || s.L < .7 ? [.94, .77, .81] : [1.06, .89, .66]),
  roof: (s) => under(s.day, s.isCool ? [.92, .79, .9] : [1.05, .91, .69]),
  gold: (s) => mix(LATE, under(s.day, [1.05, .85, .53]), foot(s)),
  field: (s) => s.isBare ? null : mix(LATE, under(s.day, [1, .88, .66]), foot(s)),
  near: (s) => mix(LATE, under(s.day, mix([.8, .73, .85], [1.12, .93, .56], soft(.34, .68, s.L))), foot(s)),
};

/* ---------- Rose: the valley lies in shade, and the snow alone has the sun ---------- */
const ROSE = LCH(.675, .078, 12);
const rosy = {
  shade: tones([.31, [.2, .034, 312]], [.42, [.245, .034, 292]], [.5, [.295, .034, 262]], [.62, [.365, .034, 232]], [.77, [.46, .034, 250]]),
  sunny: tones([.31, [.215, .034, 340]], [.42, [.265, .036, 5]], [.5, [.32, .04, 45]], [.62, [.4, .05, 66]], [.77, [.5, .056, 58]]),
  gold: tones([.6, [.49, .1, 58]], [.72, [.585, .122, 61]], [.8, [.67, .13, 65]]),
  field: tones([.75, [.5, .05, 350]], [.85, [.565, .058, 358]], [.95, [.625, .066, 5]]),
  hills: tones([.45, [.315, .058, 300]], [.57, [.375, .066, 297]], [.67, [.43, .067, 303]], [.82, [.51, .066, 318]], [.95, [.575, .068, 336]]),
  roof: tones([.45, [.33, .042, 308]], [.57, [.41, .05, 303]], [.67, [.49, .05, 308]], [.8, [.6, .046, 330]], [.95, [.76, .06, 15]]),
  wood: tones([.3, [.18, .03, 335]], [.6, [.32, .046, 15]]),
  cloud: tones([.66, [.47, .082, 308]], [.88, [.575, .08, 338]]),
  snowInSun: tones([.55, [.47, .08, 304]], [.66, [.52, .088, 299]], [.77, [.6, .08, 308]], [.89, [.74, .078, 350]]),
  snowInShade: tones([.55, [.39, .066, 298]], [.66, [.44, .075, 294]], [.77, [.51, .068, 300]], [.89, [.58, .06, 318]]),
};
export const rose = {
  ground: ROSE,
  tooth: ([L, a, b]) => [[L + .14, a, b], .2],
  sky(s) {
    if (s.isBare) return null;
    // The sun went down at the left: gold there, coral over the peaks, violet at the right
    const glow = mix(LCH(.835, .125, 66), LCH(.72, .115, 20), clamp(across(s) * 2.1)), high = mix(LCH(.755, .108, 38), LCH(.655, .085, 352), clamp(across(s) * 1.4));
    return mix(ROSE, s.isCool ? rosy.cloud(s.L) : mix(high, glow, low(s, 200)), sky(s));
  },
  peaks(s) {
    const sun = s.isBare ? LCH(.885, .088, 44) : s.C > .06 ? LCH(.785, .145, 46) : s.isCool ? rosy.snowInSun(s.L) : LCH(.83, .098, 40);
    const shade = s.isBare ? LCH(.64, .066, 324) : s.isCool ? rosy.snowInShade(s.L) : LCH(.6, .068, 335);
    const snow = mix(sun, shade, soft(395, 485, s.y));
    return isMain(s) ? snow : mix(snow, LCH(.535, .07, 325), .55);
  },
  hills: (s) => melt(s, rosy.hills(s.isBare ? .85 : s.L), LCH(.535, .072, 332), .32, 500, 670),
  roof: (s) => rosy.roof(s.L),
  wood: (s) => rosy.wood(s.L),
  inside: (s) => LCH(.17 + .17 * (s.L - .3), .034, 325),
  gold: (s) => mix(ROSE, rosy.gold(s.L), foot(s)),
  field: (s) => s.isBare ? null : mix(ROSE, rosy.field(s.L), foot(s)),
  near: (s) => mix(ROSE, mix(rosy.shade(s.L), rosy.sunny(s.L), sunny(s)), foot(s)),
};

/* ---------- Violet: the blue hour; the far melts into the sky, and one ember is left in the west ---------- */
const VIOLET = LCH(.39, .062, 309);
const dusky = {
  shade: tones([.31, [.158, .032, 298]], [.42, [.198, .036, 280]], [.5, [.24, .038, 256]], [.62, [.3, .036, 236]], [.77, [.375, .034, 256]]),
  sunny: tones([.31, [.17, .028, 318]], [.42, [.212, .026, 330]], [.5, [.255, .026, 30]], [.62, [.318, .03, 82]], [.77, [.39, .034, 78]]),
  gold: tones([.6, [.375, .062, 70]], [.72, [.455, .078, 74]], [.8, [.535, .088, 78]]),
  field: tones([.75, [.312, .04, 300]], [.85, [.345, .047, 304]], [.95, [.378, .053, 307]]),
  hills: tones([.45, [.236, .05, 293]], [.57, [.282, .06, 288]], [.67, [.325, .061, 291]], [.82, [.38, .058, 299]], [.95, [.42, .058, 307]]),
  roof: tones([.45, [.275, .048, 288]], [.57, [.345, .055, 285]], [.67, [.42, .053, 288]], [.8, [.52, .046, 298]], [.95, [.665, .042, 320]]),
  wood: tones([.3, [.145, .03, 312]], [.6, [.26, .038, 340]]),
  cloud: tones([.66, [.35, .07, 290]], [.88, [.425, .066, 306]]),
  snow: tones([.55, [.355, .066, 289]], [.66, [.415, .082, 285]], [.77, [.505, .074, 287]], [.89, [.61, .056, 302]]),
};
export const violet = {
  ground: VIOLET,
  tooth: ([L, a, b]) => [[L + .1, a, b], .26],
  sky(s) {
    if (s.isBare) return null;
    const ember = mix(LCH(.635, .13, 38), LCH(.46, .085, 345), clamp(across(s) * 2.2)), high = mix(LCH(.455, .08, 345), LCH(.42, .062, 312), clamp(across(s) * 1.3));
    return mix(VIOLET, s.isCool ? dusky.cloud(s.L) : mix(high, ember, low(s, 150) ** 2 * (1 - .6 * across(s))), sky(s));
  },
  peaks(s) {
    const snow = s.isBare ? LCH(.755, .05, 325) : s.C > .06 ? LCH(.665, .062, 355) : s.isCool ? dusky.snow(s.L) : LCH(.69, .05, 325);
    const melted = melt(s, snow, LCH(.425, .064, 301), .75, 398, 575);
    return isMain(s) ? melted : mix(melted, LCH(.405, .063, 303), .6);
  },
  hills: (s) => melt(s, dusky.hills(s.isBare ? .85 : s.L), LCH(.4, .06, 305), .35, 500, 670),
  roof: (s) => dusky.roof(s.L),
  wood: (s) => dusky.wood(s.L),
  inside: (s) => LCH(.155 + .1 * (s.L - .3), .032, 305),
  gold: (s) => mix(VIOLET, dusky.gold(s.L), foot(s)),
  field: (s) => s.isBare ? null : mix(VIOLET, dusky.field(s.L), foot(s)),
  near: (s) => mix(VIOLET, mix(dusky.shade(s.L), dusky.sunny(s.L), sunny(s)), foot(s)),
};

/* ---------- Night: a thin moon at the left, its light on the snow and on the hill below it; the lamp at the right ---------- */
const NIGHT = LCH(.214, .044, 290);
/** Where the moon stands, and how large it is */
export const MOON = { x: 455, y: 200, r: 33 };
const nightly = {
  // By day a cloud is darker than the paper; by night it is as much lighter than the dark
  cloud: tones([0, [.222, .044, 290]], [.04, [.24, .046, 287]], [.1, [.27, .05, 282]], [.2, [.306, .055, 277]], [.3, [.337, .062, 272]]),
  snow: tones([.7, [.58, .044, 277]], [.85, [.665, .044, 272]], [.96, [.77, .04, 266]]),
  snowInShade: tones([.55, [.32, .06, 278]], [.66, [.385, .076, 274]], [.77, [.48, .07, 271]], [.89, [.6, .048, 273]]),
  hills: tones([.45, [.195, .042, 283]], [.57, [.236, .052, 277]], [.67, [.276, .052, 277]], [.82, [.32, .048, 281]], [.95, [.355, .045, 284]]),
  shade: tones([.31, [.138, .028, 285]], [.42, [.17, .034, 264]], [.5, [.208, .038, 245]], [.6, [.258, .036, 231]], [.7, [.305, .034, 225]], [.77, [.335, .032, 238]]),
  // What is yellow in the sun is silver under the moon, and near the hall it keeps a little of its green
  silver: tones([.31, [.142, .028, 285]], [.42, [.182, .032, 262]], [.5, [.226, .036, 246]], [.6, [.285, .036, 232]], [.7, [.345, .035, 222]], [.77, [.38, .033, 226]]),
  green: tones([.31, [.15, .024, 300]], [.42, [.185, .022, 250]], [.5, [.222, .024, 190]], [.6, [.272, .026, 160]], [.7, [.325, .028, 140]], [.77, [.36, .028, 130]]),
  gold: tones([.6, [.33, .042, 88]], [.72, [.41, .054, 90]], [.8, [.49, .062, 93]]),
  roof: tones([.45, [.25, .05, 275]], [.57, [.32, .055, 271]], [.67, [.4, .05, 269]], [.77, [.475, .044, 270]], [.81, [.525, .038, 271]], [.95, [.66, .032, 267]]),
  field: tones([.75, [.242, .032, 240]], [.82, [.266, .036, 258]], [.88, [.286, .038, 270]], [.95, [.308, .04, 277]]),
  wood: tones([.3, [.15, .03, 330]], [.5, [.21, .035, 340]], [.68, [.3, .035, 20]], [.8, [.37, .04, 50]]),
  trunk: tones([.3, [.13, .025, 295]], [.5, [.175, .028, 305]], [.6, [.24, .03, 340]]),
};
export const night = {
  ground: NIGHT,
  tooth: ([L, a, b]) => [[L + .08, a * .9, b * .9], .3],
  sky(s) {
    if (s.isBare) return null;
    const moonlight = .75 * (1 - soft(20, 330, Math.hypot(s.x - MOON.x, (s.y - MOON.y) * 1.3)));
    return mix(NIGHT, mix(nightly.cloud(PAPER[0] - s.L), LCH(.33, .056, 275), moonlight), sky(s));
  },
  peaks(s) {
    const snow = s.isBare ? nightly.snow(.96) : s.C > .06 ? LCH(.615, .036, 300) : (s.isCool ? nightly.snowInShade : nightly.snow)(s.L);
    const melted = melt(s, snow, LCH(.39, .054, 281), .78, 395, 575);
    return isMain(s) ? melted : mix(melted, LCH(.33, .05, 282), .6);
  },
  hills: (s) => melt(s, nightly.hills(s.isBare ? .85 : s.L), LCH(.345, .05, 282), .35, 500, 670),
  roof: (s) => nightly.roof(s.L),
  wood: (s) => nightly.wood(s.L),
  trunk: (s) => nightly.trunk(s.L),
  inside: (s) => LCH(.16 + .1 * (s.L - .3), .03, 285),
  gold: (s) => mix(NIGHT, nightly.gold(s.L), foot(s, 885)),
  // A small gap between leaves is dark, and doesn't show the sky through the hill
  field: (s) => !s.isBare ? mix(NIGHT, nightly.field(s.L), foot(s, 885)) : s.size > 500 || s.y > 880 || s.y < 430 || s.x < 330 ? null : mix(NIGHT, nightly.shade(.6), .4),
  near: (s) => mix(NIGHT, mix(nightly.shade(s.L), mix(nightly.silver(s.L), nightly.green(s.L), soft(900, 2100, s.x)), sunny(s)), foot(s, 885)),
};

/** A stroke's colour in a moment. What the moment doesn't speak of is a part of the hall's wood, or simply near. */
const OTHERWISE = { window: 'inside', post: 'wood', frame: 'wood', beam: 'wood', trunk: 'wood' };
export const colourOf = (moment) => (s) => (moment[s.part] ?? moment[OTHERWISE[s.part]] ?? moment.near)(s);

/* ---------- The lamp in the hall ---------- */
const STEPS = 20;
const LIGHT = LCH(.86, .125, 74);
const flame = tones([0, [.23, .055, 38]], [.2, [.34, .085, 46]], [.42, [.5, .118, 56]], [.62, [.665, .136, 67]], [.8, [.79, .128, 77]], [1, [.915, .088, 89]]);
/** Its light falls off in brushed steps: farther out over the ground than up, for there the roof is in its way */
export const lampSteps = () => stepsOf((x, y) => {
  const dx = (x - LAMP[0]) / 1.55, dy = y - LAMP[1];
  const much = Math.sqrt((dy > -30 ? 1 : 1 - .88 * soft(0, 170, -30 - dy)) / (1 + (Math.hypot(dx, dy * (dy > 0 ? 1.1 : 1)) / 74) ** 2.6));
  return much < .09 ? 0 : much;
}, STEPS, [1500, 560, 3200, 1109], .08);
const lightAt = (step) => (step ? ((step + .5) / STEPS) ** 2 : 0);
const isGarland = (s) => s.part === 'gold' && s.y > 797 && s.y < 830 && s.x > 2196 && s.x < 2280;

/** What it makes of the hall: the wall behind it is all light, and the posts stand dark before it. `much`: 1; less, when it has just
    been lit, and its light hardly reaches the walls */
export const hallLit = (much) => (s, step) => {
  const L = Math.min(s.L, .8), wood = (l) => .16 + (l - .16) * much;
  if (isGarland(s)) return LCH(wood(.55), .15 * much, 50);
  switch (s.part) {
    case 'inside': return flame(clamp(lightAt(step) ** (.5 / much ** 2) * (s.y < 806 ? .6 : 1) * (.8 + .55 * (L - .3)) * much ** .5));
    case 'window': return flame(clamp((.82 - ((s.x - 2440) / 150) ** 2 * .5 - (s.L - .3) * .3) * much));
    case 'beam': return LCH(wood(.35 + .5 * (s.L - .45)), .085 * much, 50);
    case 'post': return L < .6 ? LCH(wood(.215), .05, 38) : LCH(wood(.4 + .75 * (L - .66)), .1 * much, 54);
    case 'frame': return s.L < .52 ? LCH(wood(.3), .07 * much, 45) : LCH(wood(.5 + .4 * (s.L - .6)), .11 * much, 60);
    default: return null;
  }
};
/** And of what lies round it: a coat of light on the leaves, the ground and the trunks, thinner the farther they are */
export function roundIt(s, step) {
  if (isGarland(s)) return null;
  const much = .8 * lightAt(step) * ({ gold: 1.5, leaf: s.y > 872 ? 1.7 : 1.05, field: s.isBare ? 0 : .62, trunk: .9 }[s.part] ?? 0) * foot(s, 885);
  if (much < .003) return null;
  const dark = colourOf(night)(s);
  return dark && coat(dark, lampOn(dark, s.day, LIGHT, much));
}

/* ---------- The lights in the sky, and the flame: small shapes, uneven as a brush leaves them ---------- */
const round = (points) => {
  const half = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], say = (p) => p.map((v) => +v.toFixed(2)).join(' ');
  return `M${say(half(points[0], points[1]))}${points.map((_, i) => { const a = points[(i + 1) % points.length]; return `Q${say(a)} ${say(half(a, points[(i + 2) % points.length]))}`; }).join('')}Z`;
};
const ring = (count, at) => Array.from({ length: count }, (_, i) => at(2 * Math.PI * i / count, i));

/** The moon, thin, lit from where the sun went down. Round 0 0, its radius 1. */
export function moon() {
  const FULL = .14, TURN = 22 * Math.PI / 180;
  const turned = (x, y) => [x * Math.cos(TURN) - y * Math.sin(TURN), x * Math.sin(TURN) + y * Math.cos(TURN)];
  const uneven = (a, much) => 1 + (noise(Math.cos(a) * 3 + 21, Math.sin(a) * 3 + 3) - .5) * much;
  const outer = Array.from({ length: 27 }, (_, i) => { const a = -.08 + (Math.PI + .16) * i / 26, r = uneven(a, .035); return turned(r * Math.cos(a), r * Math.sin(a)); });
  const inner = Array.from({ length: 27 }, (_, i) => { const a = Math.PI * (26 - i) / 26; return turned(.985 * Math.cos(a), (1 - 2 * FULL) * Math.sin(a) * uneven(a + 9, .06) - .02); });
  return round([...outer, ...inner]);
}
/** Few, and only where nobody reads: [x, y, size, colour] */
export const STARS = [
  [158, 96, 2.7, '#ccd0ec'], [330, 128, 2, '#b4b9dd'], [905, 112, 2.3, '#c6cae9'], [1052, 226, 2, '#aeb3d8'],
  [1176, 92, 3, '#e6dcd6'], [3012, 330, 2.2, '#b9bee2'], [3420, 176, 2.8, '#d0d4ee'], [3548, 262, 2, '#b4b9dd'],
];
export const star = ([x, y, size]) => round(ring(9, (a, i) => { const r = size * (1 + (noise(i * 1.3 + x, y) - .5) * .7); return [x + r * 1.15 * Math.cos(a + x), y + r * .9 * Math.sin(a + x)]; }));
/** The lamp itself, over the painting: a flame, and the stem it stands on */
export const FLAME = [
  ['#9a6426', 'M2328.800 843c1.200.8 2.200.8 3.300 0c-.3 9-.2 19 .5 27c1.600 1.600 3.500 2.300 4.900 4.200h-14.200c1.300-2 3.500-2.800 4.900-4.200c.8-9 1-18 .6-27z'],
  ['#fff1c9', 'M2330.500 842c-3.600-.9-5.800-3.800-5-8.100c.7-3.800 3.600-6.100 5.100-10.400c2.900 4.500 5.600 6.900 5.100 11.800c-.4 4.200-2.700 6.500-5.200 6.700z'],
];
