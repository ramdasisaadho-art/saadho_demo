import { useCallback, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTalksContext } from '../TalksContext.js';
import { lineAt } from './lineAt.js';
import { linesIn } from './SaidLines.jsx';
import { useFindIn } from './useFindIn.js';

/**
 * All that a design of "Read what is said" is given (README.md), whatever it looks like.
 * said:  the languages there are: [{ language, isRaw, begins: the first sentence }];  built: their lines, as the page was built with them
 * fetched: or the lines themselves, a list for each language, where the page hasn't got them in its HTML (components/talks/theater/Theater.jsx)
 * film:  usePlaying's: { is, isOn, isPlaying, begun, isOver, isWaiting, second, play, pause, ready, holdBack, subtitles, clock }
 * title: the sheet's name where it includes the talk's own
 * asked: { q, at } from a search, or null;  share, shareTalk: useShare's, for a line and for the talk, or undefined
 */
export function useReading({ said, built, fetched, film, title, asked, share, shareTalk }) {
  const { words } = useTalksContext();
  // Every sentence gets these labels. Keep them the same as the film's time and the light change, so only the lit sentences render again.
  const labels = useMemo(() => ({
    ...words.read,
    title: title ?? words.read.title,
    playFrom: words.talk.playFrom,
    shareLine: words.sharing.line,
  }), [words, title]);

  // The words are in the page once, in its HTML: they are read from there when a design first wants them
  const holder = useRef(null);
  const [inPage, setTexts] = useState(null);
  const texts = fetched ?? inPage;
  // An effect may hand on what this returns, so it is nothing: also where the words were read before
  const wake = useCallback(() => {
    if (holder.current) setTexts(linesIn(holder.current));
  }, []);
  const [chosen, setLanguage] = useState(null);
  const language = chosen ?? said[0]?.language;
  const which = said.findIndex((one) => one.language === language);
  const lines = texts?.[which] ?? null;

  // undefined: the reader has asked for nothing yet, and what they searched for is what they look at
  const [typed, setTyped] = useState(undefined);
  // Come once more from a search, they look at that again
  const [from, setFrom] = useState(asked);
  if (from !== asked) {
    setFrom(asked);
    setTyped(undefined);
  }
  const query = typed === undefined ? (asked?.q ?? null) : typed;
  const found = useFindIn(lines, query, asked ? lineAt(lines, asked.at) : 0);
  const field = useRef(null);
  const button = useRef(null);

  return {
    words: labels,
    text: {
      languages: said.map((one) => ({
        key: one.language,
        name: words.subjects[one.language],
        isRaw: one.isRaw,
        isOn: one.language === language,
        choose: () => setLanguage(one.language),
      })),
      language,
      isRaw: Boolean(said[which]?.isRaw),
      begins: said[which]?.begins,
      lines,
      built: (
        <div className="said-built" ref={holder}>
          {built}
        </div>
      ),
      wake,
    },
    film: { ...film, now: lineAt(lines, film.second) },
    find: {
      isOpen: query !== null,
      isOwn: typed !== undefined,
      query: query ?? '',
      count: found?.count ?? null,
      at: found?.at ?? 0,
      marks: found?.found,
      looked: found?.looked,
      field,
      button,
      type: setTyped,
      step(by) {
        // Going on from the word one arrived at is one's own step
        if (typed === undefined) setTyped(query);
        found?.next(by);
      },
      open() {
        flushSync(() => setTyped(''));
        field.current?.focus({ preventScroll: true });
      },
      close() {
        flushSync(() => setTyped(null));
        button.current?.focus({ preventScroll: true });
      },
    },
    asked,
    share,
    shareTalk,
  };
}
