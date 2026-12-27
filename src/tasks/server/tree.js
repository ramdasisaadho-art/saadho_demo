/*
  Markdown for the board, as a small tree of what the page knows how to draw (../Words.jsx): paragraphs, lists, a few marks and links. HTML
  in it stays the letters it was written with, and a link leads to a page or nowhere, so nothing in a file can run.
*/

const KEPT = new Set(['paragraph', 'heading', 'list', 'listItem', 'blockquote', 'strong', 'emphasis', 'delete']);
const isPage = (url) => /^(https?:\/\/|\/(?![/\\]))/i.test(url);

export function treeOf(node) {
  const inside = () => (node.children ?? []).map(treeOf).flat();
  if (node.type === 'root') return inside();
  if (node.type === 'text' || node.type === 'html') return [node.value];
  if (node.type === 'break') return [{ is: 'break' }];
  if (node.type === 'inlineCode' || node.type === 'code') return [{ is: node.type, inside: [node.value] }];
  if (node.type === 'link') return isPage(node.url) ? [{ is: 'link', to: node.url, inside: inside() }] : inside();
  if (node.type === 'list') return [{ is: node.ordered ? 'steps' : 'list', inside: inside() }];
  return KEPT.has(node.type) ? [{ is: node.type, inside: inside() }] : inside();
}
