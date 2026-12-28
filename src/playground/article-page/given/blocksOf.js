/*
  An article's text, as its finished page has it, in blocks. `html` is the words as markup (Words.jsx draws them):

    { kind: 'paragraph', html, isStrong }     isStrong: all of it is bold, as a name over what follows
    { kind: 'heading', html, id }             a part's name;  id: where the list of parts leads
    { kind: 'small-heading', html, id }
    { kind: 'quotation', html, name }         <p>s, without quotation marks round them;  name: whose words, where not Gurudev's own
    { kind: 'verse', html }                   <p>s: a verse, or a seeker's question
    { kind: 'list', items, isNumbered, start }  items: [html]
    { kind: 'photo', photo, caption }         photo: for components/Photo.jsx
    { kind: 'stroke' }                        a pause between two parts
    { kind: 'signature', blessing, name }     the last words;  either may be missing, and some articles have none. Text, not markup
*/
const wordsOf = (el) => el.innerHTML.trim();
const inParagraphs = (html) => (html.startsWith('<p') ? html : `<p>${html}</p>`);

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
    html: inParagraphs(wordsOf(figure.querySelector('blockquote'))),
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

/** { blessing, name }, or nothing: the last words are not in the text, but at the page's end (components/articles/ArticleEnd.jsx). */
export function signatureOf(page) {
  const said = (part) => page.querySelector(`.article-end__${part}`)?.textContent.trim() || undefined;
  const [blessing, name] = [said('blessing'), said('name')];
  return blessing || name ? { blessing, name } : undefined;
}

/** page: the finished page, as a document */
export function blocksOf(page) {
  const signature = signatureOf(page);
  const blocks = [...page.querySelector('.article-text').children].map((el) => {
    const read = KINDS[el.tagName];
    if (!read) throw new Error(`the text has a <${el.tagName.toLowerCase()}>, which given/blocksOf.js doesn't know`);
    return read(el);
  });
  return signature ? [...blocks, { kind: 'signature', ...signature }] : blocks;
}
