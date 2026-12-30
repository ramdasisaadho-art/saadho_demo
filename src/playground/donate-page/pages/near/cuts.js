/*
  THE PEOPLE WHO STEP OUT. Each is cut out of one photograph, as the photograph has them: nobody stands beside somebody from another, no face and no
  gesture is changed. A cut is a piece of its photograph with a transparent ground, and `box` says which, in shares of the photograph (from the left, from the
  top, to the right, to the foot): so it lies on the photograph to the pixel, wherever that is drawn, and can go from there.

    ratio   the photograph's width to its height
    box     the piece of it that the cut is
    ground  the same photograph without the people, their place filled softly from what is round it, for where someone moves in front of it

  How they were made: the system's own "lift subject" for who is in, and for the hair a matte worked out from the photograph itself. Nothing is generated.
*/
const FILES = import.meta.glob('./cuts/*.webp', { eager: true, import: 'default' });

/** One picture of this page, and its smaller one if there is one, as <img> takes it. */
export function picture(name) {
  const large = FILES[`./cuts/${name}.webp`];
  const small = FILES[`./cuts/${name}-s.webp`];
  return { src: large.src, width: large.width, height: large.height, ...(small && { srcSet: `${small.src} ${small.width}w, ${large.src} ${large.width}w` }) };
}

const cut = (name, ratio, box, more) => ({ name, ratio, box, picture: picture(name), ...more });

export const RECEIVING = cut('receiving', 1.5, [0.375, 0, 1, 1], { ground: picture('receiving-garden'), bloom: picture('receiving-bloom') });

/* The five who walk through the night, from the one furthest back: each comes at a pace of their own, so each is a cut. */
const WALK = 0.75;
export const WALKERS = {
  ratio: WALK,
  people: [
    cut('walk-red', WALK, [0.5475, 0.5129, 0.7362, 0.7473]),
    cut('walk-behind', WALK, [0.3412, 0.4674, 0.4763, 0.7581]),
    cut('walk-woman', WALK, [0.7169, 0.4927, 0.91, 0.8664]),
    cut('walk-man', WALK, [0.1644, 0.4529, 0.3362, 0.8823]),
    cut('walk-gurudev', WALK, [0.3981, 0.466, 0.6525, 0.8903]),
  ],
  shadow: cut('walk-shadow', WALK, [0, 0.845, 1, 1.0297]),
  night: { ...picture('walk-night'), box: [0, 0, 1, 0.95] },
  // …and with the night going on to the left, where the lamp doesn't reach: for a wide window. It begins at -1.25 of the photograph's width
  wide: { ...picture('walk-night-wide'), box: [-1.25, 0.15, 1, 0.95] },
};
