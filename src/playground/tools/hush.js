import './hush.css';

/*
  A piece that can only be understood among others stands among pale shapes: what is round it (all but what `shows` names,
  pieces.js) keeps its place and moves as it would, but its pictures and words are blank, so that the eye goes to the thing itself.
*/
const PICTURES = 'img, video, canvas, svg';
const hasWords = (el) => [...el.childNodes].some((node) => node.nodeType === 3 && node.data.trim());

/** What is pale in `room` now: the largest elements with none of `things` in them. */
function pale(el, things) {
  if (things.includes(el)) return;
  if (things.some((thing) => el.contains(thing))) {
    for (const child of el.children) pale(child, things);
    return;
  }
  el.dataset.hushed = '';
  for (const one of [el, ...el.querySelectorAll('*')]) {
    if (one.matches(PICTURES)) one.parentElement.dataset.blank = '';
    else if (hasWords(one) && !one.parentElement.closest('[data-blank="words"]')) one.dataset.blank = 'words';
  }
}

/** Keeps all but `shows` pale, whatever is drawn anew. Returns how to leave off. */
export function hush(room, shows) {
  let frame = 0;
  const look = () => {
    frame = 0;
    const things = [...room.querySelectorAll(shows)];
    for (const el of room.querySelectorAll('[data-hushed], [data-blank]')) {
      delete el.dataset.hushed;
      delete el.dataset.blank;
    }
    if (things.length) for (const child of room.children) pale(child, things);
  };
  const watch = new MutationObserver(() => (frame ||= requestAnimationFrame(look)));
  watch.observe(room, { childList: true, subtree: true });
  look();
  return () => {
    watch.disconnect();
    cancelAnimationFrame(frame);
  };
}
