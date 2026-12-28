/*
  An article's text, as its finished page has it, in blocks. `html` is the words as markup (Words.jsx draws them):

    { kind: 'paragraph', html, isStrong }     isStrong: all of it is bold, as a name over what follows
    { kind: 'heading', html, id }             a part's name;  id: where the list of parts leads
    { kind: 'small-heading', html, id }
    { kind: 'quotation', html, name }         <p>s, without the pair of marks round them;  name: whose words, where not Gurudev's own
    { kind: 'verse', html }                   <p>s: a verse, or a seeker's question
    { kind: 'list', items, isNumbered, start }  items: [html]
    { kind: 'photo', photo, caption }         photo: for components/Photo.jsx
    { kind: 'stroke' }                        a pause between two parts
    { kind: 'signature', blessing, name }     the last words;  blessing: not always there. Both are text, not markup
*/
const wordsOf = (el) => el.innerHTML.trim();
const inParagraphs = (html) => (html.startsWith('<p') ? html : `<p>${html}</p>`);

/** The pair of quotation marks that goes round all of it is left out, however it was typed: a style draws its own, or none. */
function withoutPair(html) {
  const [, open, says, close, stop] = /^<p>\s*(["“‘'])([\s\S]*)(["”’'])([.,]?)\s*<\/p>$/.exec(html) ?? [];
  // “One” and “another” is no pair
  const isPair = open && { '"': '"', '“': '”', '‘': '’', "'": "'" }[open] === close && !says.includes(open);
  return isPair ? `<p>${says}${stop}</p>` : html;
}

function photoOf(figure) {
  const img = figure.querySelector('img');
  const said = (name) => img.getAttribute(name) ?? undefined;
  return {
    kind: 'photo',
    photo: { src: said('src'), srcSet: said('srcset'), alt: said('alt'), width: Number(said('width')), height: Number(said('height')), position: img.style.objectPosition || undefined },
    caption: figure.querySelector('figcaption')?.textContent.trim() || undefined,
  };
}

function quotationOf(figure) {
  return {
    kind: 'quotation',
    html: withoutPair(inParagraphs(wordsOf(figure.querySelector('blockquote')))),
    name: figure.querySelector('figcaption')?.textContent.trim() || undefined,
  };
}

const headingOf = (kind) => (el) => ({ kind, html: wordsOf(el), id: el.id });
const listOf = (el) => ({ kind: 'list', items: [...el.children].map(wordsOf), isNumbered: el.matches('ol'), start: el.start });

const KINDS = {
  P: (el) => ({ kind: 'paragraph', html: wordsOf(el), isStrong: el.textContent.trim() === [...el.querySelectorAll(':scope > strong')].map((one) => one.textContent).join('').trim() }),
  H2: headingOf('heading'),
  H3: headingOf('small-heading'),
  UL: listOf,
  OL: listOf,
  BLOCKQUOTE: (el) => ({ kind: 'verse', html: inParagraphs(wordsOf(el)) }),
  HR: () => ({ kind: 'stroke' }),
  FIGURE: (el) => (el.querySelector('blockquote') ? quotationOf(el) : photoOf(el)),
};

/** The paragraph an article is signed with, where its page has it in the text. */
const lastWords = (page) => page.querySelector('.article-text[data-signed="true"] > p:last-child');

/** { blessing, name }, or nothing. It is the text's last paragraph, or stands at the page's end (components/articles/ArticleEnd.jsx). */
export function signatureOf(page) {
  const said = (part) => page.querySelector(`.article-end__${part}`)?.textContent.trim();
  if (said('blessing') || said('name')) return { blessing: said('blessing'), name: said('name') };
  const words = lastWords(page)?.textContent.trim();
  if (!words) return undefined;
  const [, blessing, name] = /^(.+?,|.+?(?=\s*\n))\s*(.+)$/s.exec(words) ?? [, undefined, words];
  return { blessing, name };
}

/** page: the finished page, as a document */
export function blocksOf(page) {
  const signature = signatureOf(page);
  const last = lastWords(page);
  const blocks = [...page.querySelector('.article-text').children].filter((el) => el !== last).map((el) => {
    const read = KINDS[el.tagName];
    if (!read) throw new Error(`the text has a <${el.tagName.toLowerCase()}>, which given/blocksOf.js doesn't know`);
    return read(el);
  });
  return signature ? [...blocks, { kind: 'signature', ...signature }] : blocks;
}
