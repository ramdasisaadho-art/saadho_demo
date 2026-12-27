import { useId, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { say } from '#lib/talks/tell.js';
import { unfold } from '#lib/unfold.js';
import { TalkQuestion } from './TalkWords.jsx';
import './asked-in-talk.css';

/**
 * What is asked in a talk: the first question, a long one cut at a few lines, and a press brings the rest of it and the
 * others. All of them are in the page from the start.
 * words: `talk` of content/site/talks.yaml
 */
export function AskedInTalk({ questions, words }) {
  const id = useId();
  const root = useRef(null);
  const list = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const isCut = useIsCut(list, isOpen);
  const more = questions.length - 1;
  const turn = () => unfold(list.current, () => flushSync(() => setOpen(!isOpen)), { top: () => parseFloat(getComputedStyle(root.current).scrollMarginTop) + list.current.offsetTop - root.current.offsetTop });
  return (
    <section className={cx('asked-in-talk', isOpen && 'is-open')} aria-labelledby={`${id}-name`} ref={root}>
      <h2 className="asked-in-talk__name t-label" id={`${id}-name`} data-yields>{words.asked}</h2>
      <ul className="asked-in-talk__list" id={`${id}-list`} ref={list}>
        {questions.map((question, i) => (
          <li key={question} className={cx(i > 0 && 'asked-in-talk__other')} data-yields>
            <TalkQuestion question={question} named />
          </li>
        ))}
      </ul>
      {(more > 0 || isCut) && (
        <button type="button" className="asked-in-talk__turn t-meta" aria-expanded={isOpen} aria-controls={`${id}-list`} onClick={turn} data-yields>
          <span className="t-strong">{isOpen ? words.askedLess : more === 0 ? words.askedWhole : more === 1 ? words.askedOne : say(words.askedMore, { n: more })}</span>
          <PenIcon name="down" />
        </button>
      )}
    </section>
  );
}

/* TODO(code, mid): a second useIsCut beside sections/Talks/card/useIsCut.js, without what that has learnt: it doesn't look again once the site's letters are there, which may
   make more lines of the same box, and then the button for the rest is missing. Move that one to components/talks, let it be held while all is open, and use it here. */
/** Whether the first question is longer than there is room for, in this width; as it was, while all of it is open. */
function useIsCut(list, isOpen) {
  const [isCut, setCut] = useState(false);
  useLayoutEffect(() => {
    if (isOpen) return;
    const words = list.current.querySelector('.cut');
    const look = () => !list.current.hasAttribute('data-folds') && setCut(words.scrollHeight > words.clientHeight + 1);
    look();
    const seen = new ResizeObserver(look);
    seen.observe(words);
    return () => seen.disconnect();
  }, [list, isOpen]);
  return isCut;
}
