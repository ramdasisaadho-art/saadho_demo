import { useRef } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { TalkTools } from '#components/talks/about/TalkTools.jsx';
import { cx } from '#lib/cx.js';
import { dayOf, langOf, lengthInWords, timeOf } from '#lib/talks/tell.js';
import { DoorButton } from './DoorButton.jsx';
import { SaidNow } from './SaidNow.jsx';
import { SubjectWords } from './SubjectWords.jsx';
import { useSaidOnce } from './useSaidOnce.js';
import { useSpeaks } from './useSpeaks.js';
import './turns.css';
import './about-book.css';

/** Two leaves of a small book under the film: on the left one its title and the small notes, on the right one what it is about,
    and, as he speaks, his words, with their time in the margin as a verse has its number. Narrower, the one over the other.
    Given: components/talks/about/README.md */
export function AboutBook({ talk, tags, base, words, tools, film, read }) {
  const speaks = useSpeaks(film) && Boolean(read);
  return (
    <div className={cx('about-book', speaks && 'is-speaking')}>
      <div className="about-book__left">
        <h1 className="about-book__title t-heading-l" lang={langOf(talk.title)} data-yields>{talk.title}</h1>
        {talk.subtitle && <p className="about-book__subtitle" lang={langOf(talk.subtitle)} data-yields>{talk.subtitle}</p>}
        <p className="about-book__notes t-meta" data-yields>
          <span>{dayOf(talk.published)} · {lengthInWords(talk.seconds, words.list)} · {words.card[talk.language]}</span>
          <span><SubjectWords tags={tags} base={base} /></span>
        </p>
      </div>
      <span className="about-book__fold"><Ornament name="rule-l" stretch="down" /></span>
      <div className="about-book__right">
        {talk.summary && (
          <div className="turns turns--rest">
            <p className="about-book__summary t-body-l" lang={langOf(talk.summary)} data-yields>{talk.summary}</p>
          </div>
        )}
        {read?.(BookDoor)}
      </div>
      <TalkTools {...tools} className="about-book__tools" />
    </div>
  );
}

AboutBook.root = 'about-book-page';
AboutBook.holdsDoor = true;

function BookDoor({ said, lang, sentences: { pieces, now }, film, isGone, ...button }) {
  const place = useRef(null);
  useSaidOnce(place, film, isGone);
  return (
    <div className={cx('book-door', isGone && 'is-gone')}>
      <div className="turns turns--voice" ref={place} data-yields>
        <div className="book-door__verse">
          <p className="book-door__time t-meta" aria-hidden="true">
            <Ornament name="flame" /> {timeOf(pieces?.[now].at ?? 0)}
          </p>
          <SaidNow said={said} lang={lang} className="book-door__said t-statement-m" />
        </div>
      </div>
      <DoorButton {...button} />
    </div>
  );
}
