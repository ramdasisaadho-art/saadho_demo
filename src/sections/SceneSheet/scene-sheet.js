import { z } from 'astro/zod';
import { photoFramed } from '#lib/images.js';
import { texts } from '#lib/readSection.js';

/** A <Photo /> from edge to edge, and on its foot a sheet of paper that says its paragraphs, one at a time. */
export const sceneSheet = {
  name: 'SceneSheet',
  designs: {
    // The sheet lies on the photograph's foot; the photograph goes on a little with each paragraph
    foot: {},
  },
  attrs: {
    // What the ways back and on are called, for people who can't see them
    earlier: z.string().default('Previous'),
    later: z.string().default('Next'),
  },
  holds: { opening: Infinity, parts: { Photo: 1 } },
  async read({ opening, parts: [photo] }, { earlier, later }) {
    if (!photo || !opening.length) throw new Error(`needs ${photo ? 'a paragraph' : 'a <Photo />'}`);
    return { steps: texts(opening), photo: await photoFramed(photo.attrs), earlier, later };
  },
};
