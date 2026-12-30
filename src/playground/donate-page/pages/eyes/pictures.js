import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';
import within from './made/within.webp';

const ABOUT = parse(told);
const SOFT = import.meta.glob('./made/soft-*.webp', { eager: true, query: '?url', import: 'default' });
/** The two soft ones of a photograph, the sharper first. */
const soft = (key) => [1, 2].map((n) => SOFT[`./made/soft-${key}-${n}.webp`]);

const FILES = import.meta.glob(['/assets/photos/{ashram-courtyard,pouring}.jpg', '/assets/photos/sangha/food-seva.jpg', '/assets/photos/seva/winter-packet.jpg'], { eager: true, import: 'default' });

/** A photograph by its name in assets/images.yaml. On the site a section's `read` hands it over (photoNamed, lib/images.js), in several widths; the playground has the one file. */
function photo(name) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height };
}

/**
 * The photographs of the first screen, by the key of what one can give to. The words stand at the right of each, on a laptop; on a phone under it.
 *   soft    the same as one sees it when the eyes are closing, and when they have almost closed (made/make.mjs)
 *   wide    how much of the screen's width it takes from the left; past that it has gone over into the dark. 1: all of it
 *   till    where in it that begins (58% without)
 *   at      its framing (object-position);  zoom, from: how much closer it is drawn, and from where
 *   narrow  its framing on a phone
 */
export const PICTURES = {
  winter: { photo: photo('winter-packet'), soft: soft('winter'), wide: 0.77, till: '67%', at: '50% 60%', zoom: 1, from: '0% 50%', narrow: '32% 50%' },
  annadanam: { photo: photo('food-seva'), soft: soft('annadanam'), wide: 0.8, at: '50% 72%', zoom: 1, from: '0% 50%', narrow: '36% 50%' },
  ashram: { photo: photo('ashram-courtyard'), soft: soft('ashram'), wide: 0.86, at: '100% 50%', zoom: 1.04, from: '30% 60%', narrow: '47% 50%' },
  monthly: { photo: photo('pouring'), soft: soft('monthly'), wide: 0.77, at: '100% 20%', zoom: 1, from: '0% 50%', narrow: '54% 50%' },
};

/** The one who gives, inside: laid on the dark as light is, with no edge (made/make.mjs). */
export const WITHIN = { alt: ABOUT['sangha-eyes-closed'].alt, src: within.src, width: within.width, height: within.height };
