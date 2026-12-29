import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const FILES = import.meta.glob(
  [
    '/assets/photos/seva/{hero-winter-drive-1,seva-meal,moment-8551,beyond-cities,seva-tree,seva-cloth}.{jpg,webp}',
    '/assets/photos/flow/{awakening,celebration}.jpg',
    '/assets/photos/glimpses/offering.jpg',
    '/assets/photos/{ashram-hall,ashram-courtyard,satsang-hero,garden-satsang,pouring,receiving}.jpg',
  ],
  { eager: true, import: 'default' },
);
const ABOUT = parse(list);

/**
 * A photograph of the page by its name in assets/images.yaml, as <DoorPhoto> takes it.
 * On the site a section's `read` hands it over in several widths (photoNamed, lib/images.js); the playground draws in the browser, and has the one file.
 *
 * frame   how it stands in its frame. A face is whole or not there at all: that is what these are measured by
 *   across, down  a point of the picture, in %, and
 *   over, under   where in the frame that point lies, in %: the same, unless it is said. The picture always reaches the frame's edges
 *   near          how much larger than its frame needs it is, 1 to begin with;  tall: the same, where the frame is the higher of the two
 *   closed        in a door that opens: a point of the picture and where in the closed door it lies, both across, in %; without it, the picture's left is seen
 * places  what is different where it stands otherwise: `swipe` (a door on a phone), and in the form `side` (beside it), `band` (over it, on a phone),
 *         `low` (the same in the second step) and `whole` (the thanks). side and whole, and the phone's, have one size: it is only uncovered
 * low     another photograph for `low`, where this one has no part that suits so low a band
 */
const photoOf = (name, frame, places = {}, low) => {
  const { file, position: _, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, ...about, src, width, height, frame, places, low };
};

/** The four doors, by the key of their slide */
export const SLIDE_PHOTOS = {
  winter: photoOf(
    'seva-winter-drive',
    { across: 100, down: 0, near: 1.1, closed: [56, 50] },
    {
      swipe: { across: 42.5, over: 50, down: 30, under: 40, tall: 1.54, closed: [100, 100] },
      side: { across: 42.5, over: 50, down: 0 },
      band: { across: 42.5, over: 50, down: 14.5, under: 0 },
      whole: { across: 14, over: 0, down: 0 },
    },
    photoOf('seva-beyond-cities', { across: 24, over: 0, down: 38.5, under: 0 }),
  ),
  annadanam: photoOf(
    'seva-meal',
    { across: 78, over: 100, down: 56, near: 1.28, closed: [78, 100] },
    {
      swipe: { across: 77, over: 100, down: 45, under: 42, near: 1.3 },
      side: { across: 77, over: 100, down: 0 },
      band: { across: 77, over: 100, down: 30, under: 0, near: 1.3 },
      low: { across: 77, over: 100, down: 62, under: 0, near: 1.3 },
      whole: { across: 77, over: 100, down: 0 },
    },
  ),
  ashram: photoOf('ashram-hall', { across: 64, down: 84, near: 1.3, closed: [57.7, 50] }),
  monthly: photoOf('glimpse-offering', { across: 66, down: 62, closed: [50, 50] }),
};

/** …and what the form shows beside a cause: its slide's. The general offering has the monthly one's */
export const causePhoto = (cause) => SLIDE_PHOTOS[cause] ?? SLIDE_PHOTOS.monthly;

export const STREAM_PHOTOS = [photoOf('satsang-hero', { across: 46, down: 50 }), photoOf('ashram-courtyard', { across: 50, down: 60 })];

export const WINTER_PHOTOS = [photoOf('seva-moment-8551', { across: 13, down: 52, near: 1.2 }), photoOf('seva-beyond-cities', { across: 64, down: 58, near: 1.9 })];

export const OPEN_DOOR = photoOf('pouring', { across: 58, down: 40 });

/** By the emblem of the fire */
export const FIRE_PHOTOS = {
  isht: photoOf('seva-tree', { across: 66, down: 50, closed: [70, 50] }, { swipe: { across: 90, down: 50 } }),
  guru: photoOf('garden-satsang', { across: 62, down: 40, near: 1.1, closed: [60.5, 50] }, { swipe: { across: 62, down: 40, near: 1.1 } }),
  sadhana: photoOf('flow-awakening', { across: 45, down: 3.5, under: 0, near: 1.1, closed: [37, 50] }, { swipe: { across: 75, down: 3.5, under: 0, near: 1.06 } }),
  sangha: photoOf('flow-celebration', { across: 50, down: 40, near: 1.1, closed: [53.3, 25] }, { swipe: { across: 50, down: 40, near: 1.1 } }),
  seva: photoOf('seva-cloth', { across: 40, down: 60, closed: [72, 90] }, { swipe: { across: 70, down: 60 } }),
};

export const PRAYER_PHOTO = photoOf('receiving', { across: 58, down: 40 });
