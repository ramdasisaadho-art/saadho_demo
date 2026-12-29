import { z } from 'astro/zod';
import { paintingNamed, photoFramed } from '#lib/images.js';
import { toLines } from '#lib/readSection.js';
import { callIn, noteIn } from '../call.js';

/** The page's last word: its ## the line, then a few quiet lines and the call. */
export const closing = {
  name: 'Closing',
  titled: false,
  designs: {
    // The watercolour over the line, in a lamp's light
    linga: {},
    // A large line among a few of the page's photographs, which go by at a pace of their own (ClosingAmong)
    among: {},
  },
  attrs: {
    painting: z.string().optional(),
    // The brush marker that stands over the line where there is no painting
    mark: z.enum(['dot', 'drop', 'flame']).optional(),
  },
  holds: { opening: Infinity, quote: true, parts: { Cta: 1, Note: 1, Photo: 6 } },
  async read({ title, quote, opening, parts }, { design, painting, mark }, page) {
    if (!title) throw new Error('needs its line: one that starts with ##');
    const photos = parts.filter((p) => p.is === 'Photo');
    if (design !== 'among' && photos.length) throw new Error('has a <Photo>, which only its design "among" shows');
    if (design === 'among' && (painting || mark || quote || noteIn(parts))) throw new Error('has the design "among", which shows its line, a few words, a <Cta /> and photographs: no painting, mark, quote or <Note>');
    return {
      text: title,
      note: toLines(opening),
      quote,
      cta: await callIn(parts, page),
      after: noteIn(parts),
      painting: painting && (await paintingNamed(painting)),
      mark,
      photos: await Promise.all(photos.map(({ attrs }) => photoFramed(attrs))),
    };
  },
};
