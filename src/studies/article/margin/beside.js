/** A bold line as short as this, by itself, is the name of what follows (who is speaking), and no sentence. */
const NAME_AT_MOST = 60;
/** Where a name's words end, besides at the next name: at a part's name, and at what is a rest. */
const RESTS = 'h2, figure, hr, .study-article__part';

const isLabel = (el) => el.matches('p') && el.firstElementChild?.matches('strong') && el.textContent.trim() === el.firstElementChild.textContent.trim() && el.textContent.trim().length <= NAME_AT_MOST;

/**
 * Tells the sheet of names in the margin (headings-margin.css) what no selector can: which bold lines are names too (data-beside), and beside how
 * many paragraphs each name stands (--rows). text: the .article-text. Returns how to take it back.
 */
export function setBeside(text) {
  const all = [...text.children];
  const named = text.querySelector(':scope > h3') ? 'h3' : 'h2';
  const isName = (el) => el.matches(named) || isLabel(el);
  const names = all.filter(isName);
  for (const name of names) {
    const after = all.slice(all.indexOf(name) + 1);
    const end = after.findIndex((el) => isName(el) || el.matches(RESTS));
    name.style.setProperty('--rows', Math.max(1, end < 0 ? after.length : end));
    if (!name.matches(named)) name.dataset.beside = '';
  }
  return () => {
    for (const name of names) {
      name.style.removeProperty('--rows');
      delete name.dataset.beside;
    }
  };
}
