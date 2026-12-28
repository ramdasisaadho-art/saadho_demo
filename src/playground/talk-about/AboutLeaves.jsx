import { useRef } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { DoorButton } from '#components/talks/about/DoorButton.jsx';
import { SaidNow } from '#components/talks/about/SaidNow.jsx';
import { SubjectsInLine } from '#components/talks/about/SubjectsInLine.jsx';
import { TalkTools } from '#components/talks/about/TalkTools.jsx';
import { useSaidOnce } from '#components/talks/about/useSaidOnce.js';
import { useSpeaks } from '#components/talks/about/useSpeaks.js';
import { AskedInTalk } from '#components/talks/AskedInTalk.jsx';
import { cx } from '#lib/cx.js';
import { dayOf, langOf, lengthInWords, timeOf } from '#lib/talks/tell.js';
import './about-leaves.css';

/**
 * The book again, its right leaf always full: under what the talk is about stands what is asked in it, for the talks with a
 * question are those of which little else is told. Nothing is tied to the leaves' feet, and the line is as long as the longer
 * of them. As he speaks his words take the place of what it is about. Given: components/talks/about/README.md
 */
export function Leaves({ talk, tags, base, words, tools, film, read }) {
  const speaks = useSpeaks(film) && Boolean(read);
  const isHis = Boolean(read) && (speaks || !talk.summary);
  const hasTwo = Boolean(read || talk.summary || talk.questions);
  return (
    <div className={cx('about-leaves', hasTwo && 'has-two', isHis && 'is-his', speaks && 'is-speaking')}>
      <div className="about-leaves__left">
        <h1 className="about-leaves__title t-title-s" lang={langOf(talk.title)} data-yields>{talk.title}</h1>
        {talk.subtitle && <p className="about-leaves__subtitle t-body-s" lang={langOf(talk.subtitle)} data-yields>{talk.subtitle.replaceAll(' · ', '\u00a0· ')}</p>}
        <p className="about-leaves__day t-meta" data-yields>
          {dayOf(talk.published)} · {lengthInWords(talk.seconds, words.list)} · {words.card[talk.language]}
        </p>
        <p className="about-leaves__subjects t-meta" data-yields><SubjectsInLine tags={tags} base={base} /></p>
        <TalkTools {...tools} className="about-leaves__tools" />
      </div>
      {hasTwo && (
        <>
          <div className="about-leaves__fold"><Ornament name="rule-l" stretch="down" /></div>
          <div className="about-leaves__right">
            <div className="about-leaves__words">
              {talk.summary && <div className="about-leaves__told"><p className="t-body" lang={langOf(talk.summary)} data-yields>{talk.summary}</p></div>}
              {read?.(LeavesDoor)}
            </div>
            {talk.questions && <div className="about-leaves__asked"><AskedInTalk questions={talk.questions} words={words.talk} /></div>}
          </div>
        </>
      )}
    </div>
  );
}

Leaves.root = 'about-leaves-page';
Leaves.holdsAsked = true;

function LeavesDoor({ said, lang, sentences: { pieces, now }, film, isGone, ...button }) {
  const place = useRef(null);
  useSaidOnce(place, film, isGone);
  return (
    <div className={cx('leaves-door', isGone && 'is-gone')}>
      <div className="leaves-door__place" ref={place}>
        <div data-yields><SaidNow said={said} lang={lang} className="t-highlight" /></div>
      </div>
      <div className="leaves-door__foot">
        <DoorButton {...button} />
        <p className="leaves-door__time t-meta" aria-hidden="true" data-yields><Ornament name="flame" /> {timeOf(pieces?.[now].at ?? 0)}</p>
      </div>
    </div>
  );
}
