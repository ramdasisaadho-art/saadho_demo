import { useId, useRef, useState } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { DoorButton } from '#components/talks/about/DoorButton.jsx';
import { SaidNow } from '#components/talks/about/SaidNow.jsx';
import { SubjectsInLine } from '#components/talks/about/SubjectsInLine.jsx';
import { TalkTools } from '#components/talks/about/TalkTools.jsx';
import { useSaidOnce } from '#components/talks/about/useSaidOnce.js';
import { useSpeaks } from '#components/talks/about/useSpeaks.js';
import { cx } from '#lib/cx.js';
import { dayOf, langOf } from '#lib/talks/tell.js';
import './turns.css';
import './about-folded.css';

/** As little as there can be: the title, and all that is told of the talk folded into it, for who asks. Save and Share are two small
    coins on the film's edge, which slip off it as it plays. Given: components/talks/about/README.md */
export function AboutFolded({ talk, tags, base, words, tools, film, read }) {
  const speaks = useSpeaks(film) && Boolean(read);
  const id = useId();
  const [isOpen, setOpen] = useState(false);
  return (
    <div className={cx('about-folded', speaks && 'is-speaking', film.isOn && 'is-on')}>
      <TalkTools {...tools} bare className="about-folded__tools" />
      <h1 className="about-folded__title t-heading" data-yields>
        <button type="button" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(!isOpen)}>
          <span lang={langOf(talk.title)}>{talk.title}</span>
          <PenIcon name="down" />
          <span className="visually-hidden">{words.about.what}</span>
        </button>
      </h1>
      <div className={cx('about-folded__more', isOpen && 'is-open')} id={id}>
        <div>
          {talk.subtitle && <p lang={langOf(talk.subtitle)} data-yields>{talk.subtitle}</p>}
          {talk.summary && <p lang={langOf(talk.summary)} data-yields>{talk.summary}</p>}
          <p className="t-meta" data-yields>
            {dayOf(talk.published)} · {words.card[talk.language]} · <SubjectsInLine tags={tags} base={base} />
          </p>
        </div>
      </div>
      {read?.(FoldedDoor)}
    </div>
  );
}

AboutFolded.root = 'about-folded-page';

function FoldedDoor({ said, lang, film, isGone, ...button }) {
  const place = useRef(null);
  useSaidOnce(place, film, isGone);
  return (
    <div className={cx('folded-door', isGone && 'is-gone')}>
      <div className="turns turns--voice" ref={place} data-yields>
        <div className="folded-door__line">
          <Ornament name="flame" />
          <SaidNow said={said} lang={lang} className="folded-door__said t-highlight" />
        </div>
      </div>
      <DoorButton {...button} />
    </div>
  );
}
