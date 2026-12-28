import { useRef } from 'react';
import { DoorButton } from '#components/talks/about/DoorButton.jsx';
import { SaidNow } from '#components/talks/about/SaidNow.jsx';
import { SubjectsInLine } from '#components/talks/about/SubjectsInLine.jsx';
import { TalkTools } from '#components/talks/about/TalkTools.jsx';
import { useSaidOnce } from '#components/talks/about/useSaidOnce.js';
import { useSpeaks } from '#components/talks/about/useSpeaks.js';
import { cx } from '#lib/cx.js';
import { dayOf, langOf } from '#lib/talks/tell.js';
import './turns.css';
import './about-voice.css';

/** The title, large, until he speaks; then it goes down into the small line at the section's foot, and what he says stands in its
    place. Given: components/talks/about/README.md */
export function AboutVoice({ talk, tags, base, words, tools, film, read }) {
  const speaks = useSpeaks(film) && Boolean(read);
  const lang = langOf(talk.title);
  return (
    <div className={cx('about-voice', speaks && 'is-speaking', !read && 'has-no-door')}>
      <div className="turns turns--rest">
        <h1 className="about-voice__title t-title-s" lang={lang} data-yields>{talk.title}</h1>
      </div>
      <div className="turns turns--rest">
        <div>
          {talk.subtitle && <p className="about-voice__subtitle t-highlight" lang={langOf(talk.subtitle)} data-yields>{talk.subtitle}</p>}
          {talk.summary && <p className="about-voice__summary" lang={langOf(talk.summary)} data-yields>{talk.summary}</p>}
        </div>
      </div>
      <div className="about-voice__hand">
        {read?.(VoiceDoor)}
        <TalkTools {...tools} className="about-voice__tools" />
      </div>
      <div className="about-voice__small">
        <div className="turns turns--voice">
          <p className="about-voice__name t-statement-s" lang={lang} data-yields>{talk.title}</p>
        </div>
        <p className="t-meta" data-yields>
          {dayOf(talk.published)} · {words.card[talk.language]} · <SubjectsInLine tags={tags} base={base} />
        </p>
      </div>
    </div>
  );
}

AboutVoice.root = 'about-voice-page';

function VoiceDoor({ said, lang, film, isGone, ...button }) {
  const place = useRef(null);
  useSaidOnce(place, film, isGone);
  return (
    <div className={cx('voice-door', isGone && 'is-gone')}>
      <div className="turns turns--voice" ref={place} data-yields>
        <div>
          <SaidNow said={said} lang={lang} className="t-statement-m" />
        </div>
      </div>
      <DoorButton {...button} />
    </div>
  );
}
