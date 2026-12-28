/*
  How many tasks wait to be reviewed, for the words low in the corner of every page (src/studies: Study.jsx, finishedPage.js).
  It stands at "Board", where the owner answers.
*/

/** Said by the server when a file in tasks/ has changed: { waits } (server/answer.js). */
export const CHANGED = 'saadho:tasks';

/** Puts the number after the word that leads to the board, and keeps it true. Returns how to stop that. */
export function showWaits(link) {
  const name = link.textContent;
  const number = document.createElement('span');
  number.className = 'study-bar__number';
  const say = ({ waits }) => {
    number.textContent = waits || '';
    link.append(number);
    link.setAttribute('aria-label', waits ? `${name}, ${waits} to review` : name);
  };
  // Without the server there is no number: the word leads there all the same
  fetch('/tasks/api/waits').then((response) => response.json()).then(say).catch(() => {});
  import.meta.hot?.on(CHANGED, say);
  return () => {
    number.remove();
    import.meta.hot?.off(CHANGED, say);
  };
}
