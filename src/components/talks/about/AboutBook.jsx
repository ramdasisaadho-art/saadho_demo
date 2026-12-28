import { useRef } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { StepFlame } from '#components/icons/StepMark.jsx';
import { cx } from '#lib/cx.js';
import { dayOf, langOf, lengthInWords, timeOf } from '#lib/talks/tell.js';
import { DoorButton } from './DoorButton.jsx';
import { SaidNow } from './SaidNow.jsx';
import { SubjectsInLine } from './SubjectsInLine.jsx';
import { TalkTools } from './TalkTools.jsx';
import { useSaidOnce } from './useSaidOnce.js';
import { useSpeaks } from './useSpeaks.js';
import './about-book.css';

/**
 * What a talk is about, the page's own way, one leaf as wide as the film over it: its title across it, its day and its subjects,
 * and under them what it is about, or, as he speaks, his words in the same place. What is pressed stands at the other edge,
 * line by line: Save and Share, and the way into reading, with the time of what is said. The words, now long and now short,
 * come last, so nothing is left hanging under them. On a phone there is one thing under another, and a line of the brush
 * before the words. Given: README.md
 */
export function AboutBook({ talk, tags, base, words, tools, film, read }) {
  const speaks = useSpeaks(film) && Boolean(read);
  // Where nothing is told of the talk his words are there from the first
  const isHis = Boolean(read) && (speaks || !talk.summary);
  return (
    <div className={cx('about-book', read && 'has-door', isHis && 'is-his', speaks && 'is-speaking')}>
      <div className="about-book__head">
        <div className="about-book__names">
          <h1 className="about-book__title t-title-s" lang={langOf(talk.title)} style={{ '--book-letters': lettersIn(talk.title) }} data-yields>{talk.title}</h1>
          {talk.subtitle && <p className="about-book__subtitle t-body-s" lang={langOf(talk.subtitle)} data-yields>{atItsEnd(talk.subtitle)}</p>}
        </div>
        <p className="about-book__day t-meta" data-yields>
          {dayOf(talk.published)} · {lengthInWords(talk.seconds, words.list)} · {words.card[talk.language]}
          <span className="about-book__dot" aria-hidden="true">{'\u00a0·'}</span>
        </p>
        <p className="about-book__subjects t-meta" data-yields>
          <SubjectsInLine tags={tags} base={base} />
        </p>
        <TalkTools {...tools} bare="narrow" className="about-book__tools" />
      </div>
      {(read || talk.summary) && (
        <>
          <Ornament name="rule-l" stretch className="about-book__rule" />
          <div className="about-book__words">
            {talk.summary && (
              <div className="about-book__told">
                <p className="t-body" lang={langOf(talk.summary)} data-yields>{talk.summary}</p>
              </div>
            )}
            {read?.(BookDoor)}
          </div>
        </>
      )}
    </div>
  );
}

AboutBook.root = 'about-book-page';

/** How many letters stand beside each other: Hindi's signs over and under them take no room of their own. */
const lettersIn = (title) => title.replace(/\p{M}/gu, '').length;

/** A dot between two things ends a line and never begins one. */
const atItsEnd = (words) => words.replaceAll(' · ', '\u00a0· ');

/** What the leaf has of what is said: the sentence, the way into reading, and the time. Given: README.md, "The door" */
function BookDoor({ said, lang, sentences: { pieces, now }, film, isGone, ...button }) {
  const place = useRef(null);
  useSaidOnce(place, film, isGone);
  return (
    <div className={cx('book-door', isGone && 'is-gone')}>
      <div className="book-door__place" ref={place}>
        <div data-yields>
          <SaidNow said={said} lang={lang} className="book-door__said t-highlight" />
        </div>
      </div>
      <div className="book-door__foot">
        <DoorButton {...button} />
        <p className="book-door__time t-meta" aria-hidden="true" data-yields>
          <StepFlame /> {timeOf(pieces?.[now].at ?? 0)}
        </p>
      </div>
    </div>
  );
}
