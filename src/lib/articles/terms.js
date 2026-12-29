/*
  A short phrase in single quotation marks (‘Hinduism’) is a term: it stands in a <span class="quoted-term">, its words in one of their own, so that
  a sheet can set it apart (components/articles/look/quoted-terms.css). Nothing of the text is changed.
  A plugin of the Markdown processor, after typeset.js, which has made the marks typographic, and places.js (astro.config.mjs).
*/

/** From mark to mark, in one line. A closing mark inside a word is an apostrophe. */
const PHRASE = /‘([^‘’\n]+(?:’(?=[\p{L}\p{M}\p{N}])[^‘’\n]+)*)’(?![\p{L}\p{M}\p{N}])/gu;
/** A whole sentence, or a long quotation, is no term. */
const isTerm = (words) => words.length <= 48 && words.split(/\s+/).length <= 5 && !/[.!?।]$/u.test(words);
/** What is set apart already */
const APART = ['strong', 'a', 'code'];

const text = (value) => ({ type: 'text', value });
const span = (properties, children) => ({ type: 'element', tagName: 'span', properties, children });

function markIn(node, ctx) {
  for (const child of [...(node.children ?? [])]) {
    if (child.type !== 'text') {
      if (!APART.includes(child.tagName)) markIn(child, ctx);
      continue;
    }
    const pieces = [];
    let from = 0;
    for (const { index, 0: pair, 1: words } of child.value.matchAll(PHRASE)) {
      if (!isTerm(words)) continue;
      const term = span({ className: ['quoted-term'], 'data-part': 'terms' }, [text(pair[0]), span({}, [text(words)]), text(pair.at(-1))]);
      if (index > from) pieces.push(text(child.value.slice(from, index)));
      pieces.push(term);
      from = index + pair.length;
    }
    if (!from) continue;
    if (from < child.value.length) pieces.push(text(child.value.slice(from)));
    ctx.replaceNode(child, pieces);
  }
}

export const terms = {
  name: 'saadho-terms',
  before(root, ctx) {
    if (ctx.fileURL?.pathname.includes('/content/articles/')) markIn(root, ctx);
  },
};
