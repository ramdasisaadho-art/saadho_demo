import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

/*
  The five photographs, each as a lens sees it on its way (made by make/lens.py). For each there are, all of one size:
    0 … 6   the way of the sharpness: 0 on the one who receives, 3 on what passes from hand to hand, 6 on the one who gives. Each is a whole picture, so there is
            no edge between sharp and soft that could show
    mid     nothing sharp any more, a little
    all     nothing sharp at all: what one photograph goes out through, and the next comes in through
    small   a small square of it, beside its name (not of the first)

  size    the picture's own width and height; the places below are told in it
  wide    how a window looks at it. `sees`: the most of it that is seen, [width, height]. `at`: [x, y, across, down], the point x, y of the picture stands so far
          across and down in what is seen (0 to 1). There it stays: only the sharpness goes
  narrow  the same where the words lie under it, on a phone
  words   where it is quiet: before, on which side and how high (`start`, `end`; `top`, `middle`, `low`), and after; and in what the letters are there (`ink`, `cream`)
  isDark  its light is lamplight: the header is in cream on it
*/
const FILES = import.meta.glob('./steps/*.avif', { query: '?url', import: 'default', eager: true });
const file = (name, step) => FILES[`./steps/${name}-${step}.avif`];
const texts = parse(told);

const photo = (name, of, rest) => ({
  name,
  alt: texts[of].alt,
  steps: [0, 1, 2, 3, 4, 5, 6].map((step) => file(name, step)),
  mid: file(name, 'mid'),
  all: file(name, 'all'),
  small: file(name, 'small'),
  ...rest,
});

export const FIRST = 'first';

export const PHOTOS = {
  [FIRST]: photo('boy', 'seva-moment-8520', {
    size: [1880, 1047],
    wide: { sees: [1590, 1000], at: [444, 480, 0.198, 0.54] },
    narrow: { sees: [860, 1047], at: [1200, 520, 0.5, 0.5] },
    words: { before: ['end', 'top', 'ink'], after: ['start', 'middle', 'ink'] },
  }),
  winter: photo('girl', 'seva-moment-8509', {
    size: [1780, 1047],
    wide: { sees: [1516, 1000], at: [520, 440, 0.198, 0.48] },
    narrow: { sees: [860, 1047], at: [800, 540, 0.5, 0.5] },
    words: { before: ['start', 'top', 'ink'], after: ['end', 'middle', 'ink'] },
  }),
  annadanam: photo('food', 'seva-serving', {
    size: [1840, 973],
    wide: { sees: [1572, 940], at: [440, 500, 0.174, 0.517] },
    narrow: { sees: [800, 973], at: [640, 440, 0.5, 0.47] },
    words: { before: ['end', 'middle', 'ink'], after: ['end', 'low', 'ink'] },
  }),
  ashram: photo('tilak', 'sangha-tilak', {
    size: [1707, 1460],
    wide: { sees: [1707, 1200], at: [1707, 600, 1, 0.5355] },
    narrow: { sees: [1200, 1460], at: [1107, 720, 0.5, 0.5] },
    words: { before: ['end', 'top', 'ink'], after: ['end', 'top', 'ink'] },
  }),
  monthly: photo('pour', 'pouring', {
    size: [2775, 1235],
    wide: { sees: [2000, 1200], at: [390, 555, 0.198, 0.48] },
    narrow: { sees: [1010, 1235], at: [1480, 640, 0.5, 0.5] },
    words: { before: ['start', 'middle', 'cream'], after: ['start', 'middle', 'cream'] },
    isDark: true,
  }),
};

const view = (which, { sees, at }) => Object.fromEntries(
  ['sees-x', 'sees-y', 'x', 'y', 'across', 'down'].map((of, i) => [`--${which}-${of}`, [...sees, ...at][i]]),
);

/** A photograph's places, as its CSS takes them (lens-picture.css). */
export const placesOf = ({ size, wide, narrow }) => ({ '--size-x': size[0], '--size-y': size[1], ...view('wide', wide), ...view('narrow', narrow) });
