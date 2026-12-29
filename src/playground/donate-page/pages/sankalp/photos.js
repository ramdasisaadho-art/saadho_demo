import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(['/assets/photos/*.jpg', '/assets/photos/{glimpses,flow}/*.jpg', '/assets/photos/seva/*.{jpg,webp}'], { query: '?url', import: 'default', eager: true });

/**
 * A photograph by its name in assets/images.yaml, as SankalpPhoto takes it. On the site a section's `read` hands it over (photoNamed,
 * lib/images.js), in several widths; the playground draws in the browser, and has the one file.
 * at:   the part of it that is seen (object-position), and how much nearer it is, out of that point: '78% 18%', 1.2
 * low:  the same below 900 px, where its frame is wide and low
 */
const photo = (name, at, near = 1, low = [at, near]) => {
  const { file, alt } = ABOUT[name];
  return { src: FILES[`/assets/${file}`], alt, at, near, lowAt: low[0], lowNear: low[1] ?? 1 };
};

/** By the slides' keys (words.hero.slides). */
export const SLIDES = {
  winter: photo('seva-winter-drive', '78% 18%', 1.2, ['50% 20%']),
  annadanam: photo('seva-meal', '60% 60%', 1, ['0% 40%', 1.32]),
  ashram: photo('ashram-courtyard', '46% 60%', 1, ['46% 80%', 1.1]),
  monthly: photo('pouring', '52% 40%', 1, ['56% 20%']),
};

export const STREAMS = photo('ashram-hall', '50% 40%');
export const WINTER = photo('seva-moment-ghat-shawl', '50% 52%', 1.32, ['50% 36%', 1.2]);
export const NITYA = photo('glimpse-offering', '50% 60%');

/** Seekers' moments: ashram seva, satsangs, sangha gatherings. */
export const FIRES = [
  photo('seva-cloth', '35% 60%'),
  photo('flow-awakening', '40% 30%', 1.08),
  photo('seva-field', '50% 48%'),
  photo('flow-celebration', '50% 40%', 1.08),
  photo('glimpse-seekers', '38% 40%'),
  photo('flow-kirtan', '50% 14%'),
];
