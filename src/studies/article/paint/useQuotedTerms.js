import { useEffect } from 'react';
import './quoted-terms.css';

// typeset.js has already curled the writer's marks. A closing mark inside a
// word is an apostrophe. Leave full sentences and long quotations alone.
const phrase = /‘([^‘’\n]+(?:’(?=[\p{L}\p{M}\p{N}])[^‘’\n]+)*)’(?![\p{L}\p{M}\p{N}])/gu;

function markTerms(node) {
  const text = node.data;
  if (!text.includes('‘') || node.parentElement.closest('.quoted-term, strong, a, code, script, style, .article-start, [aria-hidden="true"]')) return;
  const pieces = [];
  let from = 0;
  for (const { index, 0: pair, 1: words } of text.matchAll(phrase)) {
    if (words.length > 48 || words.split(/\s+/).length > 5 || /[.!?।]$/u.test(words)) continue;
    const term = document.createElement('span');
    term.className = 'quoted-term';
    term.dataset.part = 'terms';
    const word = document.createElement('span');
    word.textContent = words;
    term.append(pair[0], word, pair.at(-1));
    pieces.push(text.slice(from, index), term);
    from = index + pair.length;
  }
  if (from) node.replaceWith(...pieces, text.slice(from));
}

function markIn(root) {
  if (!root.isConnected) return;
  if (root.nodeType === Node.TEXT_NODE) return markTerms(root);
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walk.nextNode()) nodes.push(walk.currentNode);
  nodes.forEach(markTerms);
}

/** Study only. Keep the words and both marks searchable and selectable.
 * A quotation or emphasis island can replace its text when a look changes. */
export function useQuotedTerms() {
  useEffect(() => {
    const text = document.querySelector('.article-text');
    markIn(text);
    const watch = new MutationObserver((changes) => {
      for (const change of changes) change.addedNodes.forEach(markIn);
    });
    watch.observe(text, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, []);
}
