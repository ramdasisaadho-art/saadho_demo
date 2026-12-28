import { useRef } from 'react';
import { DoorButton } from '#components/talks/about/DoorButton.jsx';
import { SaidNow } from '#components/talks/about/SaidNow.jsx';
import { SubjectsInLine } from '#components/talks/about/SubjectsInLine.jsx';
import { TalkTools } from '#components/talks/about/TalkTools.jsx';
import { useSaidOnce } from '#components/talks/about/useSaidOnce.js';
import { useSpeaks } from '#components/talks/about/useSpeaks.js';
import { cx } from '#lib/cx.js';
import { dayOf, langOf, lengthInWords } from '#lib/talks/tell.js';
import './about-large.css';

/** What is told in more letters than this stands a step smaller. */
const LONG = 170;

/** His words, large, in the middle under the film, as the words of a film stand; before he speaks what the talk is about has their
    place and their size. The title is the caption under them. Given: components/talks/about/README.md */
export function Large({ talk, tags, base, words, tools, film, read }) {
  const speaks = useSpeaks(film) && Boolean(read);
  const isHis = Boolean(read) && (speaks || !talk.summary);
  const hasWords = Boolean(read || talk.summary);
  return (
    <div className={cx('about-large', isHis && 'is-his', !hasWords && 'has-title-alone')}>
      <div className="about-large__words">
        {talk.summary && (
          <div className="about-large__told">
            <p className={talk.summary.length > LONG ? 't-highlight' : 't-statement-m'} lang={langOf(talk.summary)} data-yields>{talk.summary}</p>
          </div>
        )}
        {read?.(LargePlace)}
      </div>
      <h1 className={cx('about-large__title', hasWords ? 't-statement-s' : 't-title-s')} lang={langOf(talk.title)} data-yields>{talk.title}</h1>
      <p className="about-large__notes t-meta" data-yields>
        {dayOf(talk.published)} · {lengthInWords(talk.seconds, words.list)} · {words.card[talk.language]} · <SubjectsInLine tags={tags} base={base} />
      </p>
      <TalkTools {...tools} className="about-large__tools" />
    </div>
  );
}

Large.root = 'about-large-page';

function LargePlace({ said, lang, film, isGone, sentences: _, ...button }) {
  const place = useRef(null);
  useSaidOnce(place, film, isGone);
  return (
    <div className={cx('large-door', isGone && 'is-gone')}>
      <div className="large-door__place" ref={place}>
        <div data-yields><SaidNow said={said} lang={lang} className="t-statement-m" /></div>
      </div>
      <DoorButton {...button} />
    </div>
  );
}
