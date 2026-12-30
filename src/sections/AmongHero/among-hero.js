import { z } from 'astro/zod';
import { imageNamed, photoFramed } from '#lib/images.js';
import { texts } from '#lib/readSection.js';
import { share } from '#lib/smallTags.js';
import { callIn } from '../call.js';

// How many photographs hang round the first on the wall, and then the one that lies wide under it
const ON_WALL = 4;

/**
 * The page's opening, and what it says next: its title (the page's own) over a photograph that fills the window; as one scrolls, it is one of
 * many on a wall. Its first paragraph is the line under the title. Then its ##, and three paragraphs: on the wall, beside the wide
 * photograph, and the last line. Then five <Photo />: the four on the wall, and the wide one.
 */
export const amongHero = {
  name: 'AmongHero',
  titled: false,
  designs: {
    // The photograph steps back, and is one of many on a wall
    wall: {},
  },
  attrs: {
    eyebrow: z.string().optional(),
    // The same word in Hindi, small beside it
    eyebrowHindi: z.string().optional(),
    photo: z.string(),
    // What is seen of it in a wide window, and where there are two columns, as on a phone
    position: share.optional(),
    positionNarrow: share.optional(),
    // How much wider than a wide window it lies there: "1.18". So it can be moved across, to leave the words their place
    zoom: z.coerce.number({ error: 'is a number, like "1.2"' }).min(1, 'is 1 or more, like "1.2"').default(1),
    // The point of the window, across and down, that stays in sight as it is cut to its place on the wall: where a face is
    keeps: share.default('50% 50%'),
  },
  holds: { opening: 4, parts: { Photo: ON_WALL + 1, Cta: 1 } },
  async read({ title, opening, parts }, { eyebrow, eyebrowHindi, photo, position, positionNarrow, zoom, keeps }, page) {
    if (!title) throw new Error('needs a title for what it says after the first screen: a line that starts with ##');
    if (opening.length !== 4) throw new Error(`needs four paragraphs, the line under the page's title and three under its ##, and has ${opening.length}`);
    const photos = parts.filter((p) => p.is === 'Photo');
    if (photos.length !== ON_WALL + 1) throw new Error(`needs five <Photo />, four on the wall and one under it, and has ${photos.length}`);
    const [lede, ...text] = texts(opening);
    const [wide, ...wall] = (await Promise.all(photos.map(({ attrs }) => photoFramed(attrs)))).reverse();
    return {
      title: page.title,
      eyebrow,
      eyebrowHindi,
      lede,
      cta: await callIn(parts, page),
      // whole: how it is framed where it stands on the wall from the first
      photo: { ...(await photoFramed({ name: photo, position, positionNarrow })), whole: (await imageNamed(photo)).position },
      zoom,
      keeps,
      why: { title, text },
      wall: wall.reverse(),
      wide,
    };
  },
};
