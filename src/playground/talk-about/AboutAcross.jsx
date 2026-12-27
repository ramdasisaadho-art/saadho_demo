import { useRef } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { DoorButton } from '#components/talks/about/DoorButton.jsx';
import { SaidNow } from '#components/talks/about/SaidNow.jsx';
import { SubjectWords } from '#components/talks/about/SubjectWords.jsx';
import { TalkTools } from '#components/talks/about/TalkTools.jsx';
import { useSaidOnce } from '#components/talks/about/useSaidOnce.js';
import { useSpeaks } from '#components/talks/about/useSpeaks.js';
import { cx } from '#lib/cx.js';
import { dayOf, langOf, lengthInWords, timeOf } from '#lib/talks/tell.js';
import './about-across.css';

/**
 * What a talk is about on one leaf, as wide as the film: the title across it; its day and subjects on one quiet line; and under that
 * what it is about, or, as he speaks, his words. What is pressed stands at the other edge, line for line: Save and Share,
 * and under them the way into reading. The words, which are now long and now short, are the last of it, so nothing
 * under them is ever left hanging. Given: components/talks/about/README.md
 * isBeside: where the window is wide enough the leaf stands beside the film
 */
function AboutAcross({ talk, tags, base, words, tools, film, read, isBeside }) {
  const speaks = useSpeaks(film) && Boolean(read);
  const isHis = Boolean(read) && (speaks || !talk.summary);
  return (
    <div className={cx('about-across', isBeside && 'about-across--beside', read && 'has-door', isHis && 'is-his', speaks && 'is-speaking')}>
      <div className="about-across__names">
        <h1 className="about-across__title t-title-s" lang={langOf(talk.title)} data-yields>{talk.title}</h1>
        {talk.subtitle && <p className="about-across__subtitle t-body-s" lang={langOf(talk.subtitle)} data-yields>{talk.subtitle.replaceAll(' · ', '\u00a0· ')}</p>}
      </div>
      <p className="about-across__notes t-meta" data-yields>
        <span className="about-across__day">{dayOf(talk.published)} · {lengthInWords(talk.seconds, words.list)} · {words.card[talk.language]}<span className="about-across__dot">{'\u00a0·'}</span></span>
        <span><SubjectWords tags={tags} base={base} /></span>
      </p>
      <TalkTools {...tools} className="about-across__tools" />
      {(talk.summary || read) && (
        <div className="about-across__words">
          {talk.summary && (
            <div className="about-across__told">
              <p className="t-body" lang={langOf(talk.summary)} data-yields>{talk.summary}</p>
            </div>
          )}
          {read?.(AcrossDoor)}
        </div>
      )}
    </div>
  );
}

export const Across = (given) => <AboutAcross {...given} />;
Across.root = 'about-across-page';

export const Beside = (given) => <AboutAcross {...given} isBeside />;
Beside.root = 'about-across-page about-beside-page';

function AcrossDoor({ said, lang, sentences: { pieces, now }, film, isGone, ...button }) {
  const place = useRef(null);
  useSaidOnce(place, film, isGone);
  return (
    <div className={cx('across-door', isGone && 'is-gone')}>
      <div className="across-door__place" ref={place}>
        <div data-yields>
          <SaidNow said={said} lang={lang} className="across-door__said t-highlight" />
        </div>
      </div>
      <div className="across-door__hand">
        <DoorButton {...button} />
        <p className="across-door__time t-meta" aria-hidden="true" data-yields>
          <Ornament name="flame" /> {timeOf(pieces?.[now].at ?? 0)}
        </p>
      </div>
    </div>
  );
}
