import { firstOf } from './firstOf.js';

/*
  What an article's page has to know of its text before anything is drawn, and what no sheet can find out. Said as the text is made into a page:
    the first letter of its first paragraph, in a place of its own, and <Start> before it, which may draw it (components/articles/ArticleStart.astro)
    which bold lines are names (data-beside), and beside how many paragraphs each of the smallest names stands (--rows): components/articles/look/headings-margin.css
    which of its quotations each one is: <Quote nth>
  A plugin of the Markdown processor, after typeset.js (astro.config.mjs).
*/

/** A bold line as short as this, by itself, is the name of what follows (who is speaking), and no sentence. */
const NAME_AT_MOST = 60;

const isTag = (node, ...names) => names.includes(node.tagName ?? node.name);
/** Where a name's words end, besides at the next name: at a part's name, and at what is a rest. */
const isRest = (node) => isTag(node, 'h2', 'hr', 'Quote', 'Photo');

function isLabel(node, ctx) {
  const strong = isTag(node, 'p') && node.children.find(({ type }) => type !== 'text');
  const words = ctx.textContent(node).trim();
  return Boolean(strong) && isTag(strong, 'strong') && words === ctx.textContent(strong).trim() && words.length <= NAME_AT_MOST;
}

/** The first words in an element: its first text that isn't only a space. */
function firstText(node) {
  if (node.type === 'text') return node.value.trim() ? node : undefined;
  for (const child of node.children ?? []) {
    const found = firstText(child);
    if (found) return found;
  }
  return undefined;
}

const text = (value) => ({ type: 'text', value });

function markFirst(paragraph, ctx) {
  const node = firstText(paragraph);
  const lead = node ? node.value.length - node.value.trimStart().length : 0;
  const first = node && firstOf(node.value.slice(lead));
  if (!first) return;
  const { before, letter, alone } = first;
  const end = lead + before.length + letter.length + (alone ? 1 : 0);
  const said = { letter, ...(before && { before }), ...(alone && { alone: 'yes' }) };
  // (a word by itself has its space with it: beside a large letter that would be one too many)
  ctx.replaceNode(node, [
    { type: 'element', tagName: 'span', properties: { className: ['article-start__plain'] }, children: [text(node.value.slice(0, end))] },
    text(node.value.slice(end)),
  ]);
  ctx.insertBefore(paragraph.children[0], { type: 'mdxJsxTextElement', name: 'Start', attributes: Object.entries(said).map(([name, value]) => ({ type: 'mdxJsxAttribute', name, value })), children: [] });
}

export const places = {
  name: 'saadho-places',
  before(root, ctx) {
    if (!ctx.fileURL?.pathname.includes('/content/articles/')) return;
    const all = root.children.filter(({ type }) => type === 'element' || type === 'mdxJsxFlowElement');

    const smallest = all.some((node) => isTag(node, 'h3')) ? 'h3' : 'h2';
    const isName = (node) => isTag(node, smallest) || isLabel(node, ctx);
    all.forEach((node, i) => {
      if (!isName(node)) return;
      const after = all.slice(i + 1);
      const end = after.findIndex((one) => isName(one) || isRest(one));
      ctx.setProperty(node, 'style', `--rows: ${Math.max(1, end < 0 ? after.length : end)}`);
      if (!isTag(node, smallest)) ctx.setProperty(node, 'data-beside', '');
    });

    all.filter((node) => isTag(node, 'Quote')).forEach((node, nth) => ctx.setAttribute(node, 'nth', String(nth)));

    const paragraph = all.find((node) => isTag(node, 'p'));
    if (paragraph) markFirst(paragraph, ctx);
  },
};
