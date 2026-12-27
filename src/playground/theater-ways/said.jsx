import { useLayoutEffect, useRef } from 'react';
import { WordButton } from '#components/talks/read/sheet/WordButton.jsx';
import { goesOn } from '#components/talks/about/goesOn.js';
import { Passing } from '#components/talks/read/Passing.jsx';
import { pieceAt } from '#components/talks/read/piecesOf.js';
import { langOf } from '#lib/talks/tell.js';
import { SAYS } from './talks.js';
import { TheaterIcon } from '#components/talks/theater/TheaterIcon.jsx';
import { AtFoot } from './signs.jsx';
import './said.css';

/** A second word at the foot of what is told, beside "Read on". */
function Word({ enter, way, talk }) {
  const own = useRef(null);
  // Right under the last line there is, be it one or two: the lines' place is as high as two
  useLayoutEffect(() => {
    const says = own.current.parentElement.querySelector('.face-first__says');
    if (!says) return undefined;
    const watch = new ResizeObserver(() => own.current?.style.setProperty('--said-h', `${says.offsetHeight}px`));
    watch.observe(says);
    return () => watch.disconnect();
  }, []);
  return (
    <span className="said-way" ref={own}>
      <WordButton ref={way} icon={<TheaterIcon />} onClick={enter}>
        {SAYS.theater}
        <span className="visually-hidden">: {talk.title}</span>
      </WordButton>
    </span>
  );
}

/** While the video plays his words run by under it, in the place of the first lines: a glimpse of what the theater is. All of it leads there. */
function Runs({ enter, way, talk, film, pieces }) {
  const n = pieces ? pieceAt(pieces, (film.second ?? 0) + 0.2) : null;
  const text = pieces?.[n].text;
  return (
    <div className="said-runs">
      <TheaterIcon className="said-runs__sign" />
      <div className="said-runs__words t-statement-s" aria-hidden="true">
        {text && (
          <Passing name={String(n)} className="said-runs__one" lang={langOf(text)}>
            {goesOn(text)}
          </Passing>
        )}
      </div>
      <button type="button" ref={way} className="said-runs__way t-meta" onClick={enter}>
        <span>{SAYS.theater}</span>
        <span className="visually-hidden">
          {' '}– {SAYS.goOn}: {talk.title}
        </span>
      </button>
    </div>
  );
}

export const said = { name: 'said', near: '.said-way button', Beside: Word, Under: Runs, Foot: AtFoot };
