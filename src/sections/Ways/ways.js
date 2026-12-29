import { photoFramed } from '#lib/images.js';
import { toLines } from '#lib/readSection.js';
import { callIn } from '../call.js';

const WAYS = 3;

/** Three ways to do one thing, each a ### with a line in stars that says what it is, a paragraph, a link on a line of its own if there is one, and a <Photo />. */
export const ways = {
  name: 'Ways',
  designs: {
    // Photographs and words by turns, as the fields of a board
    board: {},
  },
  holds: { opening: Infinity, items: 3, itemParts: { Photo: 1 }, parts: { Cta: 1 }, links: true },
  async read({ opening, items, parts }, attrs, page) {
    if (items.length !== WAYS) throw new Error(`needs three ways, each a ###, and has ${items.length}`);
    return { intro: toLines(opening), items: await Promise.all(items.map(wayOf)), cta: await callIn(parts, page) };
  },
};

async function wayOf({ text: title, paragraphs, parts: [photo] }) {
  const no = (what) => {
    throw new Error(`has "${title}", which ${what}`);
  };
  if (!photo) no('needs a <Photo />');
  const [gloss, words, link] = paragraphs;
  if (!gloss?.allEm || !words) no('needs a line in stars that says what it is, *like this*, and then a paragraph');
  if (words.links.length) no('has a link in its paragraph. It goes on a line of its own under it');
  if (link && !(link.links.length === 1 && link.rich.length === 1)) no('has a second paragraph. Under the first there may be a link alone, [its words](its address)');
  return {
    title,
    gloss: gloss.text,
    text: words.text,
    link: link && { label: link.text, href: link.links[0] },
    photo: await photoFramed(photo.attrs),
  };
}
