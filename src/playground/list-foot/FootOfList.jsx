import { useLayoutEffect, useRef } from 'react';
import paintingUrl from '#assets/paintings/footer-painting.svg?url';
import { Ornament } from '#components/icons/Ornament.jsx';
import { TalksContext } from '#components/talks/TalksContext.js';
import '#footer/painted-footer.css';
import { ms } from '#lib/motion.js';
import { say, timeInWords } from '#lib/talks/tell.js';
import { CardsDetails } from '#sections/Talks/CardsDetails.jsx';
import { NewerTalks } from '#sections/Talks/more/NewerTalks.jsx';
import { piecesOf } from '#sections/Talks/more/piecesOf.js';
import { layFor, likenessOf, move } from '#sections/Talks/more/rests/leaf.js';
import { lands, leaves } from '#sections/Talks/more/rests/leaves.js';
import { rise } from './rise.js';
import { useListHere } from './useListHere.js';
import { CONTEXT, words } from './words.js';
import './foot-of-list.css';

/**
 * A foot where it stands on the talks' page: under the last two rows of films, over the footer.
 * Foot: the design. It may say how the films it asked for come: Foot.brings(articles), those that are new; or have motions of
 * its own (`moves`, src/sections/Talks/more/README.md)
 * comes: the talks come by themselves here, for a design that lets them;  isComing: they were asked for and aren't there yet
 */
export function FootOfList({ Foot, comes = false, isComing = false, of, from, shown }) {
  const list = useRef(null);
  const foot = useRef(null);
  const whole = useRef(null);
  const { way, stands, came, isHere } = useListHere({ of, from, shown }, { within: list });
  // A foot with none of its own: it goes by light, and what is in sight of the films rises, or as it says
  useLayoutEffect(() => {
    way.moves.current ??= {
      leaves: (how) => (how === 'older' ? goesByLight(foot.current) : leaves(whole.current)),
      comes: (articles, how) => {
        if (how === 'begin') lands(articles, null, foot.current);
        else (Foot.brings ?? simply)(articles.filter((el) => el.getBoundingClientRect().top < window.innerHeight * 1.2));
      },
    };
  });
  const { times, talks, end } = way;
  // A chapter's name stands over its talks where it begins; what is cut off over these has its own further up
  const chapterAt = (talk) => times.find(({ at }) => at === stands + talks.indexOf(talk));
  return (
    <TalksContext.Provider value={CONTEXT}>
      <div className="foot-of-list">
        <div className="container foot-of-list__whole" ref={whole} data-list="" data-away={way.isAway || undefined}>
          <div className="foot-of-list__talks" ref={list}>
            <NewerTalks {...way} />
            {isHere && piecesOf(talks, way.began, times.length > 0).map((piece) => (
              <section key={piece.key}>
                {(chapterAt(piece.talks[0]) || piece.time?.length > 4) && <Head time={piece.time} count={chapterAt(piece.talks[0])?.count} />}
                <CardsDetails talks={piece.talks} />
                {Foot.Marks && <Foot.Marks talks={piece.talks} at={stands + talks.indexOf(piece.talks[0])} {...{ times }} rested={way.rested} />}
              </section>
            ))}
          </div>
          {isHere && <div className="foot-of-list__foot" ref={foot}><Foot {...way} words={words} comes={comes} isComing={isComing} /></div>}
          <p className="visually-hidden" role="status">
            {came?.had > 0 && !came.bySelf && talks.length > came.had && say(words.foot.came, { n: talks.length - came.had, time: timeInWords(way.all[end - 1].published.slice(0, 7)) })}
          </p>
        </div>
        <div className="painted-footer foot-of-list__footer" aria-hidden="true">
          <img className="painted-footer__scene" src={paintingUrl} width="3600" height="1049" alt="" />
        </div>
      </div>
    </TalksContext.Provider>
  );
}

/** A year's name over its talks, as the page has it (MoreYears.jsx); there it opens the years too. */
const Head = ({ time, count }) => (
  <h2 className="foot-of-list__head" data-head={time}>
    <span className="t-title" data-becomes="name">{timeInWords(time)}</span>
    <span className="foot-of-list__rule" data-becomes="rule"><Ornament name="rule-l" stretch /></span>
    {count && <span className="t-meta foot-of-list__count" data-becomes="count">{say(words.more.talks, { n: count })}</span>}
  </h2>
);

const simply = (articles) => rise(articles, ms('--dur-quick'));

/** It goes where it stood on the screen, as the films take its place. */
function goesByLight(foot) {
  const { top, left, width } = foot.getBoundingClientRect();
  const likeness = likenessOf(foot);
  Object.assign(likeness.style, { position: 'fixed', top: `${top}px`, left: `${left}px`, width: `${width}px`, pointerEvents: 'none' });
  for (const part of likeness.querySelectorAll('[data-goes]')) part.style.visibility = 'hidden';
  foot.parentElement.append(layFor(foot.parentElement, likeness, [move(likeness, { opacity: [1, 0] }, '--dur', '--ease-tone', { fill: 'both' })]));
}
