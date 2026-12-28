import { useRef, useState } from 'react';
import { FootRests } from '#sections/parts/list/more/rests/FootRests.jsx';
import { useListGrown } from '#sections/parts/list/more/useListGrown.js';
import './articles-more.css';

/** How many stand on show at first: the newest large and two rows of three. */
const FIRST = 7;
/** How many a press adds: two rows of three. */
const STEP = 6;

const noLink = () => ({});

/**
 * The articles a few at a time, and under them the same foot as the talks' (parts/list/more/rests/FootRests.jsx): the button, which of all
 * are on show, and at the end a word that these are all. What comes, comes as it does there. Another list begins again at the first.
 * articles: the list, newest first
 * draw(items, { first }): draws them, in a grid or a column; `first` how many of the list stand before the first of them. Each is an <article>
 * words: { more, shown, coming, began, allOf, came }, the foot's: content/site/articles.yaml
 * narrowed: it isn't the list of all the articles, something is chosen: the end then says how many there are, and not where it began
 * Without script all of them are there: the rest stand in <noscript>.
 */
export function ArticlesMore({ articles, draw, words, narrowed = false }) {
  const list = useRef(null);
  const moves = useRef(null);
  const view = articles.map(({ slug }) => slug).join();
  const [at, setAt] = useState({ view, end: FIRST });
  // Another list: it begins again, and what was added is forgotten
  if (at.view !== view) setAt({ view, end: FIRST });
  const end = Math.min(at.view === view ? at.end : FIRST, articles.length);
  const total = articles.length;
  const grown = useListGrown(list, end, moves);

  const way = {
    talks: articles.slice(0, end),
    all: articles,
    first: 0,
    end,
    total,
    times: [],
    began: null,
    step: STEP,
    isComing: false,
    rested: [],
    narrowed,
    moves,
    link: noLink,
    words: {
      list: { more: words.more, shown: words.shown },
      foot: { coming: words.coming, began: words.began, allOf: words.allOf, came: words.came },
      more: {},
    },
    older: end < total ? ({ to = Math.min(end + STEP, total) } = {}) => {
      moves.current?.leaves('older');
      grown.older();
      setAt({ view, end: to });
    } : null,
  };

  return (
    <div ref={list} data-list="">
      {draw(way.talks, { first: 0 })}
      {total > end && (
        <noscript>
          <div className="articles-more__rest">{draw(articles.slice(end), { first: end })}</div>
        </noscript>
      )}
      {total > FIRST && <FootRests {...way} preload={null} />}
    </div>
  );
}
