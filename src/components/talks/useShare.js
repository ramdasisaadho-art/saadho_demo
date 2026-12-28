import { useCallback, useState } from 'react';

/** A phone's own share sheet, where there is one: a computer's is a menu few know. */
const hasOwnSheet = () => Boolean(navigator.share) && window.matchMedia('(pointer: coarse)').matches;

/** Its address as it is given to others: a talk's, { at } a moment in it, or that of anything else with an `href` of its own (an article). */
export const linkTo = (talk, at) => `${window.location.origin}${talk.href ?? `/talks/${talk.id}`}${at ? `?t=${at}` : ''}`;

/** What is said with the link: the talk's title, after the words of a line when it is a line. */
export const wordsFor = (talk, line) => (line ? `“${line.text}”\n${talk.title}` : talk.title);

/**
 * Sharing a talk, a line of it, or an article ({ href, title }): with the phone's own sheet, else on a panel (SharePanel.jsx).
 * Returns { share(button, line), asked, end }: line is { at, text }; asked: { button, line } while the panel is wanted.
 */
export function useShare(talk) {
  const [asked, setAsked] = useState(null);
  const share = useCallback(
    (button, line) => {
      if (!hasOwnSheet()) return setAsked({ button, line });
      // Closed without sharing, it says so as an error
      navigator.share({ title: talk.title, text: wordsFor(talk, line), url: linkTo(talk, line?.at) }).catch(() => {});
    },
    [talk],
  );
  const end = useCallback(() => setAsked(null), []);
  return { share, asked, end };
}
