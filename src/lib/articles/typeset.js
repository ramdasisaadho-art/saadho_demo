/*
  An article's words as they are set. A writer types quotation marks as the keyboard has them, and in more than one way; on the page
  they are the typographic ones, “ ” and ‘ ’. A <Quote> is drawn with a mark of its own (components/Quotation.jsx), so the pair round all
  of it is left out. And the last words, a blessing and whose it is, are taken from the text and given to the page, which
  ends with them (components/articles/ArticleEnd.jsx).
  A plugin of the Markdown processor (astro.config.mjs), for the files in content/articles alone.
*/

const BLOCK = /^(p|h[1-6]|li|ul|ol|blockquote|table|thead|tbody|tr|t[dh])$/;

/** Straight marks made typographic. None is added or lost: each letter keeps its place. */
export const curled = (text) =>
  text.replace(/["']/g, (mark, at) => {
    const opens = /^$|[\s([{—–\-/“‘"']/.test(text[at - 1] ?? '') && /\S/.test(text[at + 1] ?? '');
    if (mark === '"') return opens ? '“' : '”';
    // (’90s: left out, not opened)
    return opens && !/^\d\ds\b/.test(text.slice(at + 1)) ? '‘' : '’';
  });

/** Where the pair stands that goes round all of a quotation, [from, to], or nothing. A full stop may stand after it. */
export function pairRound(text) {
  const from = text.search(/\S/);
  const closing = { '“': /”/g, '‘': /’(?![\p{L}\p{M}\p{N}])/gu }[text[from]];
  // The first that closes is the last of all: “One” and “another” is no pair
  const to = closing ? text.slice(from).search(closing) + from : -1;
  return to > from && /^[.,]?\s*$/.test(text.slice(to + 1)) ? [from, to] : undefined;
}

/** A blessing and whose it is, on a line each or with a comma between them; or nothing, where these words are a sentence. */
export function signatureIn(text) {
  const words = text.trim();
  if (!words || words.length > 60 || /[.!?।:]$/.test(words)) return undefined;
  const [, blessing, name] = /^(.+?,?)(?:(?<=,)\s*|\s*\n\s*)(.+)$/s.exec(words) ?? [, words];
  return { blessing, name };
}

/** The runs of words in a node, each a list of { node, text }: what stands in one paragraph is one run, whatever is bold in it. */
function runsIn(node, runs = [[]]) {
  for (const child of node.children ?? []) {
    const parts = runs.at(-1);
    if (child.type === 'text') parts.push({ node: child, text: child.value });
    else if (child.tagName === 'br') parts.push({ text: '\n' });
    else if (child.tagName === 'code') parts.push({ text: '`' });
    else {
      const isBlock = child.type === 'mdxJsxFlowElement' || BLOCK.test(child.tagName ?? '');
      if (isBlock) runs.push([]);
      if (child.name === 'Quote') runs.at(-1).isQuote = true;
      // A quotation of more than one paragraph is one run: its pair goes round all of them
      if (child.name === 'Quote') runs.at(-1).push(...runsIn(child).flatMap((run) => [...run, { text: '\n' }]));
      else runsIn(child, runs);
      if (isBlock) runs.push([]);
    }
  }
  return runs;
}

const textOf = (run) => run.map(({ text }) => text).join('');

export const typeset = {
  name: 'saadho-typeset',
  before(root, ctx) {
    if (!ctx.fileURL?.pathname.includes('/content/articles/')) return;

    // Only where it is the last of the text: with a quotation after it, it stays where the writer put it
    const [last, before] = root.children.filter(({ type }) => type === 'element' || type === 'mdxJsxFlowElement').reverse();
    const signed = last?.tagName === 'p' ? signatureIn(textOf(runsIn(last).flat())) : undefined;
    if (signed) {
      ctx.data.astro.frontmatter.signed = signed;
      ctx.removeNode(last);
      // A line drawn between the text and it: the end has a stroke of its own
      if (before?.tagName === 'hr') ctx.removeNode(before);
    }

    for (const run of runsIn({ children: root.children.filter((node) => !signed || node !== last) })) {
      const words = curled(textOf(run));
      const pair = run.isQuote ? pairRound(words) : undefined;
      let at = 0;
      for (const { node, text } of run) {
        const from = at;
        at += text.length;
        const set = words.slice(from, at).split('').filter((_, i) => !pair?.includes(from + i)).join('');
        if (node && set !== text) ctx.setField(node, 'value', set);
      }
    }
  },
};
