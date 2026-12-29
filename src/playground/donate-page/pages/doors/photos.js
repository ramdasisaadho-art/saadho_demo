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
 * across, down  what of it is framed, in % (object-position), and the point it comes nearer to
 * near          how much nearer than its frame needs: 1.2
 * keeps         in a door that opens: which part of the open picture is still seen while it is closed, from 0 (its left edge) to 1 (its right one)
 */
const photoOf = (name, across, down, near = 1, keeps = 0.5) => {
  const { file, position: _, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { name, ...about, src, width, height, across, down, near, keeps };
};

/** The four doors, by the key of their slide */
export const SLIDE_PHOTOS = {
  winter: photoOf('seva-winter-drive', 100, 15, 1.1, 0.5),
  annadanam: photoOf('seva-meal', 0, 56, 1.3, 0.82),
  ashram: photoOf('ashram-hall', 64, 84, 1.3, 0.5),
  monthly: photoOf('glimpse-offering', 66, 62, 1, 0.5),
};

/** …and what the form shows beside a cause: its slide's. The general offering has the monthly one's */
export const causePhoto = (cause) => SLIDE_PHOTOS[cause] ?? SLIDE_PHOTOS.monthly;

export const STREAM_PHOTOS = [photoOf('satsang-hero', 46, 50), photoOf('ashram-courtyard', 50, 60)];

export const WINTER_PHOTOS = [photoOf('seva-moment-8551', 13, 52, 1.2), photoOf('seva-beyond-cities', 64, 58, 1.9)];

export const OPEN_DOOR = photoOf('pouring', 58, 40);

/** By the emblem of the fire */
export const FIRE_PHOTOS = {
  isht: photoOf('seva-tree', 45, 50, 1, 0.45),
  guru: photoOf('garden-satsang', 62, 40, 1.1, 0.6),
  sadhana: photoOf('flow-awakening', 45, 40, 1.1, 0.33),
  sangha: photoOf('flow-celebration', 50, 40, 1.1, 0.5),
  seva: photoOf('seva-cloth', 40, 60, 1, 0.45),
};

export const PRAYER_PHOTO = photoOf('receiving', 58, 40);
