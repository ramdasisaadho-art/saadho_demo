import { useState } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { StepButton } from '#components/StepButton.jsx';
import { Film } from '#components/talks/Film.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { langOf, metaOf, say, timeOf } from '#lib/talks/tell.js';
import { FoundTitle } from '#studies/talks/found/FoundTitle.jsx';
import { MoreSign } from '#studies/talks/found/MoreSign.jsx';
import { useCutToFit } from '#sections/Talks/found/useCutToFit.js';
import { useFoundTalk } from '#studies/talks/found/useFoundTalk.js';
import { nameOf } from '#sections/Talks/found/FoundParts.jsx';
import { inShort } from './inShort.js';
import './card-over.css';

/**
 * Under the title there is nothing but how long the talk is; what was found is said in two or three words in the film's
 * corner. Opened, the light in the film goes down and the words that were found stand on it, as the words under a film
 * do, one thing at a time and large. The arrows go through them. Nothing under the film moves, nor anything round the
 * card. A press on "Play from 0:50" brings the light back, and the film plays from there.
 */
export function CardOver(props) {
  const { talk } = props;
  const { words, subject } = useTalksContext();
  const { finds, film, said, isOpen, isHere, id, view, card, title, sign, told, turn } = useFoundTalk({ ...props, covers: true });
  const [n, setN] = useState(0);
  const [way, setWay] = useState(1);
  const slides = slidesOf(finds, said, words, subject);
  const slide = slides[Math.min(n, slides.length - 1)];
  const isOn = film.film.on;
  const go = (by) => {
    setWay(by);
    setN(n + by);
  };
  async function open(e) {
    if (isOpen) return turn(e);
    film.film.pause();
    setN(0);
    await said.all();
    return turn(e);
  }
  const short = inShort(finds, words);
  return (
    <article className={cx('card-over', 'arrive', isOpen && 'is-open')} {...card}>
      <div className="card-over__film" data-nav={isOpen ? 'dark' : undefined}>
        <div inert={isOpen}>
          <Film {...film}>{!isOn && short && <span className="card-over__short t-meta">{short}</span>}</Film>
        </div>
        {isHere && (
          <div className="card-over__night found-ink--gold" id={id} inert={!isOpen} ref={view} tabIndex={-1} role="group" aria-label={talk.title}>
            <p className="card-over__name t-meta">
              {slide.kind === 'question' && <Ornament name="flame" />}
              {slide.name}
            </p>
            <Words key={`${slide.kind} ${slide.at ?? slide.text}`} {...slide} way={way} />
            <div className="card-over__foot t-meta">
              {slide.at !== undefined ? (
                <button type="button" className="card-over__play" onClick={() => told.goTo(slide.at)}>
                  <PlayIcon />
                  {say(words.found.card.play, { time: timeOf(slide.at) })}
                </button>
              ) : (
                <span />
              )}
              {slides.length > 1 && (
                <span className="card-over__steps">
                  <StepButton dir={-1} label={words.found.card.before} disabled={!n} onClick={() => go(-1)} />
                  <span aria-live="polite">{say(words.found.moment.which, { n: n + 1, all: slides.length })}</span>
                  <StepButton dir={1} label={words.found.card.next} disabled={n >= slides.length - 1} onClick={() => go(1)} />
                </span>
              )}
            </div>
          </div>
        )}
      </div>
      <FoundTitle {...title} role="t-highlight" />
      <div className="card-over__under t-meta">
        <p id={`${id}why`}>{metaOf(talk, words.list)}</p>
        <MoreSign {...sign} more={0} onClick={open} />
      </div>
    </article>
  );
}

function Words({ text, marks, way }) {
  const cut = useCutToFit(text, 190);
  return (
    <p className="card-over__words t-statement-s" lang={langOf(text)} style={{ '--way': way }}>
      <span ref={cut.ref}>
        <Marked text={text} marks={marks} most={cut.most} before={Math.round(cut.most * 0.45)} />
      </span>
    </p>
  );
}

/** Each thing that was found as one to look at by itself: { kind, name, text, marks, at }. */
function slidesOf({ why, subtitle, questions, summary, said: isSaid, subject: key }, said, words, subject) {
  // By another word for it, it is told with that one
  const on = why.kind === 'subject' ? why : key && { text: subject(key).name, marks: [[0, subject(key).name.length]] };
  const named = (kind, one) => ({ kind, name: nameOf({ kind }, words), ...one });
  return [
    ...questions.filter(({ marks }) => marks).map((one) => named('question', one)),
    summary?.marks && named('description', summary),
    ...(isSaid ? said.list.map((one) => named('said', one)) : []),
    subtitle && named('title', subtitle),
    on && named('subject', { text: on.text, marks: on.marks }),
    summary && !summary.marks && named('description', summary),
  ].filter(Boolean);
}
