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

/* Who stands for each cause, by its key (given/giving.js): on the page, and at the giving, where their photograph comes back round them (photos.js, WORLDS). Whoever stands together here
   stood together there: each is one cut of one photograph. */
export const GROUPS = {
  winter: cut('group-winter', 1.5, [0.21, 0.28, 0.716, 1]),
  annadanam: cut('group-annadanam', 1, [0.2, 0.03, 1, 1]),
  // (a hanging drum that hid the man's shoulder is out of it)
  ashram: cut('group-ashram', 0.667, [0.205, 0.12, 0.96, 1]),
  general: cut('group-monthly', 1.5, [0, 0.078, 0.932, 1]),
};

/* What Dāna does in the one who gives: a woman on brick steps, and the steps without her. */
export const HER = cut('her', 1.5, [0.12, 0.165, 0.615, 1], { ground: picture('her-wall') });

/* Under the trees: Gurudev in his chair, and a seeker who sits before him, so that he can come forward behind her. */
export const GARDEN = cut('garden-he', 1.5, [0.3, 0.205, 0.795, 0.86], { front: cut('garden-front', 1.5, [0.69, 0.59, 0.97, 0.86]) });

/* What he pours: the site's painting seva-river, turned round and kept to a stream, which leaves his vessel as a thread and widens. */
export const RIVER = picture('river');

export const POURING = cut('pouring', 1.5, [0.095, 0.095, 0.722, 1]);
export const PRAYER = cut('prayer-he', 1.1845, [0.1, 0.205, 0.475, 1]);

/* The five fires, by their emblem (words.js). */
export const FIRES = {
  isht: cut('fire-ishta', 1, [0.2, 0.1, 0.98, 1]),
  guru: cut('fire-guru', 0.6667, [0, 0.21, 0.955, 1]),
  sadhana: cut('fire-sadhana', 1, [0.02, 0.09, 1, 1]),
  sangha: cut('fire-sangha', 1.5, [0.22, 0.24, 0.895, 0.715]),
  seva: cut('fire-seva', 0.8611, [0, 0.16, 0.84, 1]),
};
