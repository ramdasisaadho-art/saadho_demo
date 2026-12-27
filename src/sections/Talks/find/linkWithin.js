import { isPlainClick } from '#lib/links.js';

/**
 * A subject's link while something is searched for: it changes where that is looked for, and the words stay. Without
 * words it is the subject's own.
 * subject: { link, change };  q: what is written, or null;  choose: the head's (README.md)
 */
export function linkWithin({ link, change }, { q, choose }) {
  if (!q?.trim()) return link;
  return {
    ...link,
    onClick: (e) => {
      if (!isPlainClick(e)) return;
      e.preventDefault();
      choose({ ...change, q });
    },
  };
}
