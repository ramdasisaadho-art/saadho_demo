import { useEffect, useState } from 'react';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { StepButton } from '#components/StepButton.jsx';
import { Film } from '#components/talks/Film.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { langOf, metaOf, say, timeOf } from '#lib/talks/tell.js';
import { FoundTitle } from '#studies/talks/found/FoundTitle.jsx';
import { makeRoomFor } from '#sections/Talks/found/makeRoomFor.js';
import { MoreSign } from '#studies/talks/found/MoreSign.jsx';
import { useFoundTalk } from '#studies/talks/found/useFoundTalk.js';
import { MomentLine } from '#studies/talks/MomentLine.jsx';
import { FoundParts, partsOf } from '#sections/Talks/found/FoundParts.jsx';
import { inShort } from './inShort.js';
import './card-beads.css';

/**
 * Under the film runs a line as long as it, from its beginning to its end, with a point of light wherever the word is
 * said; under the title stands how often that is. Opened, the words of one of those moments stand there, and one goes
 * from moment to moment, by a press on the line or by the arrows: the light glides along. Under them is what was found in
 * what is written. The film stays where it is, plays from the moment on show, and takes the light along as it plays.
 */
export function CardBeads(props) {
  const { talk } = props;
  const { words } = useTalksContext();
  const { finds, film, said, now, isOpen, isHere, id, card, title, sign, told, turn } = useFoundTalk({ ...props, change: makeRoomFor });
  const best = finds.said?.at;
  const [at, setAt] = useState(best);
  const list = said.list;
  const n = Math.max(0, list.findIndex((moment) => moment.at === at));
  const along = list.length > 1 ? list.map((moment) => moment.at / talk.seconds) : [...(finds.said?.along ?? [])].sort((a, b) => a - b);
  // Until they are all read, the best is where the search says it is
  const lit = list.length > 1 ? n : along.indexOf(finds.said?.along[0]);

  // The film has come to another one
  const [heard, setHeard] = useState(now);
  if (heard !== now) {
    setHeard(now);
    if (now) setAt(now.at);
  }
  const goTo = (second) => {
    setAt(second);
    // While it plays it goes along
    if (film.film.on) told.goTo(second);
  };
  useEffect(() => {
    // All of them are to be gone through, not only the best
    if (isOpen && said.rest > 0) said.all();
  }, [isOpen, said]);

  /** A press on the line: the moment nearest to it, and the card opens on it. */
  async function press(e) {
    const box = e.currentTarget.getBoundingClientRect();
    const where = ((e.clientX - box.left) / box.width) * talk.seconds;
    await said.all();
    const all = await Promise.all(finds.said.along.map((_where, i) => finds.said.read(i)));
    goTo(all.reduce((a, b) => (Math.abs(b.at - where) < Math.abs(a.at - where) ? b : a)).at);
    if (!isOpen) turn(e);
  }

  const moment = list[n];
  const parts = partsOf(told).filter(({ kind }) => kind !== 'said');
  return (
    <article className={cx('card-beads', 'arrive', isOpen && 'is-open')} {...card}>
      <Film {...film} />
      <div className="card-beads__line" onClick={finds.said && press}>
        {finds.said && <MomentLine moments={{ along, n: Math.max(0, lit) }} />}
      </div>
      <FoundTitle {...title} role="t-highlight" />
      <div className="card-beads__foot t-meta" id={`${id}why`}>
        <p className="card-beads__short">{inShort(finds, words) ?? metaOf(talk, words.list)}</p>
        <MoreSign {...sign} more={0} />
      </div>
      {isHere && (
        <div className="card-beads__more" id={id} inert={!isOpen}>
          {moment && (
            <div className="card-beads__moment">
              <div className="card-beads__way">
                <button type="button" className="card-beads__play t-meta" onClick={() => told.goTo(moment.at)}>
                  <PlayIcon />
                  {say(words.found.card.play, { time: timeOf(moment.at) })}
                </button>
                {list.length > 1 && (
                  <span className="card-beads__steps t-meta">
                    <StepButton dir={-1} label={words.found.card.before} disabled={!n} onClick={() => goTo(list[n - 1].at)} />
                    <span aria-live="polite">{say(words.found.moment.which, { n: n + 1, all: list.length })}</span>
                    <StepButton dir={1} label={words.found.card.next} disabled={n === list.length - 1} onClick={() => goTo(list[n + 1].at)} />
                  </span>
                )}
              </div>
              <p className="card-beads__his t-statement-s" key={moment.at} lang={langOf(moment.text)}>
                <Marked text={moment.text} marks={moment.marks} most={150} before={60} />
              </p>
            </div>
          )}
          <FoundParts parts={parts}>
            <TalkOnward talk={talk} label={words.card.open} second />
          </FoundParts>
        </div>
      )}
    </article>
  );
}
