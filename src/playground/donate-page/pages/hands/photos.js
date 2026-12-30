import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

/*
  WHICH PHOTOGRAPH STANDS WHERE: none twice, but where one goes on looking at the same one.

    First screen, and the giving   seva-serving, seva-moment-8520, seva-cloth, pouring (WORLDS); at the thank-you sangha-greeting
    What Dāna does                 sangha-tilak (she who gives cut out of it: tilak-giver.webp, and tilak-leaves.webp for what is behind her)
    Two streams                    satsang-hero, seva-tree (what hangs in it cut out: tree-bell.webp, …)
    Winter Seva                    seva-winter-drive; the two cards winter-caps, winter-socks
    Nitya Dāna                     seva-moment-ghat-shawl
    The five fires                 seva-circle; the glimpses flow-kirtan, seva-field, flow-celebration
    The prayer                     sangha-elder-greeting
*/
const ABOUT = parse(told);
const FILES = import.meta.glob(
  ['/assets/photos/{pouring,satsang-hero}.jpg', '/assets/photos/sangha/{greeting,tilak,elder-greeting}.jpg', '/assets/photos/flow/{kirtan,celebration}.jpg', '/assets/photos/seva/{seva-serving,moment-8520,seva-cloth,seva-tree,hero-winter-drive-1,winter-caps,winter-socks,moment-ghat-shawl,seva-circle,seva-field}.{jpg,webp}'],
  { eager: true, import: 'default' },
);

/**
 * A photograph by its name in assets/images.yaml, as <Photo> takes it. On the site a section's `read` hands it over (photoNamed, lib/images.js), in
 * several widths; the playground draws in the browser, and has the one file.
 */
export function photo(name, position) {
  const { file, alt } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, alt, src, width, height, position };
}

/**
 * The worlds round the hands. Each has its photograph and the hands in it, from the wrist to the fingers, in shares of the photograph: [x, y, x, y].
 *   comes   the hand that lies on the one before it, as this world comes
 *   goes    the hand the next one's lies on, as this world goes (the same one, unless it is said)
 *   low     it is shown only so far down
 * Where each lies in the window is CSS (hands-worlds.css, by data-world).
 */
export const WORLDS = {
  // The right of the two that serve
  annadanam: { photo: photo('seva-serving'), comes: [0.632, 0.165, 0.56, 0.31] },
  // It comes with the hand that gives, and goes with the one that has received
  winter: { photo: photo('seva-moment-8520'), comes: [0.735, 0.535, 0.65, 0.56], goes: [0.462, 0.785, 0.575, 0.705] },
  ashram: { photo: photo('seva-cloth'), comes: [0.632, 0.648, 0.715, 0.6] },
  monthly: { photo: photo('pouring'), comes: [0.525, 0.595, 0.665, 0.625], low: 0.845 },
  // Hands that thank
  thanks: { photo: photo('sangha-greeting'), comes: [0.386, 0.595, 0.362, 0.492] },
};

export const TILAK = photo('sangha-tilak');
export const SATSANG = photo('satsang-hero');
export const TREE = photo('seva-tree');
export const DRIVE = photo('seva-winter-drive');
export const CAPS = photo('winter-caps', '40% 50%');
export const SOCKS = photo('winter-socks', '50% 50%');
export const GHAT = photo('seva-moment-ghat-shawl');
/** Many hands in one fire, and who they are. */
export const CIRCLE = photo('seva-circle');
export const GLIMPSES = [photo('flow-kirtan', '62% 50%'), photo('seva-field'), photo('flow-celebration')];
export const ELDER = photo('sangha-elder-greeting');
