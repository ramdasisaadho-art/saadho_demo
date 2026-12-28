import { useRef } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { DoorButton } from '#components/talks/about/DoorButton.jsx';
import { SaidNow } from '#components/talks/about/SaidNow.jsx';
import { SubjectsInLine } from '#components/talks/about/SubjectsInLine.jsx';
import { TalkTools } from '#components/talks/about/TalkTools.jsx';
import { useSaidOnce } from '#components/talks/about/useSaidOnce.js';
import { useSpeaks } from '#components/talks/about/useSpeaks.js';
import { cx } from '#lib/cx.js';
import { dayOf, langOf } from '#lib/talks/tell.js';
import './about-valley.css';

/** Paused for so long (ms), the title comes back. */
const COMES_BACK = 1600;

/** The film and its words stand in one landscape: under the film is the open sky with the title in it, and under that the
    footer's valley, with what the talk is about at its foot. As he speaks his words are in the title's place, and when he is
    silent it comes back. What opens to read them is the same sky, grown over the page. Given: components/talks/about/README.md */
export function AboutValley({ talk, tags, base, words, tools, film, read }) {
  const speaks = useSpeaks(film, COMES_BACK) && Boolean(read);
  const { painting } = words.skies.valley;
  return (
    <div className={cx('about-valley', speaks && 'is-speaking', film.isPlaying && 'is-playing')}>
      <div className="about-valley__head">
        <Ornament name="flame" className="about-valley__flame" />
        <TalkTools {...tools} className="about-valley__tools" />
      </div>
      <div className={cx('about-valley__sky', read && 'has-door')}>
        <div className="about-valley__what">
          <h1 className="t-title-s" lang={langOf(talk.title)} data-yields>{talk.title}</h1>
          {talk.subtitle && <p className="about-valley__subtitle t-highlight" lang={langOf(talk.subtitle)} data-yields>{talk.subtitle}</p>}
          <p className="about-valley__day t-meta" data-yields>
            {dayOf(talk.published)} · {words.card[talk.language]} · <SubjectsInLine tags={tags} base={base} />
          </p>
        </div>
        {read?.(ValleyDoor)}
      </div>
      <div className="about-valley__land">
        <img src={painting.src} width={painting.width} height={painting.height} alt="" decoding="async" />
      </div>
      {talk.summary && <p className="about-valley__summary" lang={langOf(talk.summary)} data-yields>{talk.summary}</p>}
    </div>
  );
}

AboutValley.root = 'about-valley-page';

function ValleyDoor({ said, lang, film, isGone, ...button }) {
  const place = useRef(null);
  useSaidOnce(place, film, isGone);
  return (
    <div className={cx('valley-door', isGone && 'is-gone')}>
      <div className="valley-door__place" ref={place} data-yields>
        <SaidNow said={said} lang={lang} className="t-statement-m" />
      </div>
      <DoorButton {...button} />
    </div>
  );
}
