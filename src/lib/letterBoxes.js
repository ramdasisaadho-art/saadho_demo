/** The boxes an element's letters stand in, line by line. (Its paragraphs' own boxes are as wide as the column.) */
export function letterBoxes(el) {
  const letters = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const boxes = [];
  while (letters.nextNode()) {
    const range = document.createRange();
    range.selectNodeContents(letters.currentNode);
    boxes.push(...range.getClientRects());
  }
  return boxes.filter(({ width }) => width);
}
