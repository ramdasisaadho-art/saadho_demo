import { useEffect } from 'react';
import { flushSync } from 'react-dom';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { SoftScroll } from '#components/SoftScroll.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { langOf, monthOf } from '#lib/talks/tell.js';
import { FaceCard } from '../card/FaceCard.jsx';
import { FaceRises } from '../card/FaceRises.jsx';
import { useFace } from '../card/useFace.js';
import { FoundLine } from './FoundLine.jsx';
import { FoundParts, partsOf } from './FoundParts.jsx';
import { makeRoomFor } from './makeRoomFor.js';
import { bestOf } from './told.js';
import { useFinds } from './useFinds.js';
import { useSaid } from './useSaid.js';
import { useWayFound } from './useWayFound.jsx';
import { useWholeParts } from './useWholeParts.js';
import './card-leaf.css';

/** This long (ms) a press waits for the words said to be fetched, so that they open whole. */
const PATIENCE = 600;
/** How many moments stand on an open card before "All 29 times": one more alone isn't worth a press. */
const few = (all) => (all > 4 ? 3 : 4);

/* TODO(component, mid): this reaches into the card it is made of. It writes FaceCard's title by hand (`face__title`,
   though card/FaceCard.jsx exports FaceTitle), and `grow()` below looks for `.face__sheet`, `.face__foot`, `.face__rest`
   and SoftScroll's `.soft-scroll__view`. Give FaceTitle `children` for the marked words, and let useFace hand out refs or
   a `grow` of its own: then the card can change its inside without breaking what is found. */
/**
 * A talk that was found is the same card as in the list of talks (card/CardDetails.jsx), closed and open: where that
 * has the first words of what was asked, this has the words that were found, and "Details" in the place of "Read on".
 * The film draws back into its corner, the title rises, and under it stands each thing that was found, first the moments
 * one can go to. The card is as high as it was, but where its film is small and leaves too little room to read in: there
 * it is taller while it is open. A moment that is pressed turns it back, and the film plays from there.
 * hit, talk, asked: as the answer and the page give them (README.md)
 * kind:         only talks found in this kind of place are shown: it is what the card tells, and opens with
 * isOpen, turn: whether it is open, and turn(id), which asks for the other; left out, the card keeps it itself
 * onFilm(id, on): its film is there, or no longer
 * useWay:       the hook that adds the second way of watching, the site's own if not said. It is given { face, finds, tells, asked } and returns any of
 *                 film            what plays in the place of the card's own;  sign, isUp, foot: FaceCard's
 *                 line            what the closed card tells, another way: FoundLine's { tells, lead }
 *                 under(line)     draws the place of those lines, and what stands there while the film plays
 *                 moment({ at, marks })  what each moment of the open card has at its end (FoundParts)
 *                 theater         to be drawn within the card
 */
export function CardLeaf({ hit, talk, asked, kind, isOpen: given, turn, onFilm, useWay = useWayFound }) {
  const { words } = useTalksContext();
  const finds = useFinds(hit, talk, asked, kind);
  const own = useFace({ talk, isOpen: given, onTurn: turn && (() => turn(hit.id)) });
  const turned = { ...own, turn: () => grow(own.card.current, () => flushSync(own.turn)) };
  const best = bestOf(finds, kind);
  const way = useWay({ face: turned, finds, tells: best, asked });
  const face = way.film ? { ...turned, film: { ...turned.film, film: way.film } } : turned;
  const { isOpen, film, door, card, told } = face;
  const said = useSaid(finds.said, isOpen, { few });
  useWholeParts(told, isOpen, '.found-parts__part');

  async function open() {
    await Promise.race([said.read(), new Promise((late) => setTimeout(late, PATIENCE))]);
    if (door.current) face.turn();
  }
  function goTo(at) {
    face.turn();
    film.film.play(at);
    // Read far down a card that is higher than the window, its film begins out of sight
    card.current.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }

  const { on } = film.film;
  useEffect(() => {
    if (!on) return undefined;
    onFilm?.(hit.id, true);
    return () => onFilm?.(hit.id, false);
  }, [on, hit.id, onFilm]);

  const read = (
    <SoftScroll className="card-leaf__told" on={isOpen} label={words.card.aboutTalk} ref={told}>
      <FoundParts parts={partsOf({ talk, finds, said, goTo, way: way.moment, first: [kind, 'said'] })}>
        <p className="card-leaf__when t-meta">{monthOf(talk.published)}</p>
      </FoundParts>
    </SoftScroll>
  );
  const shut = (
    <div className="card-leaf__shut" aria-hidden={isOpen || undefined}>
      <FoundLine tells={best} {...way.line}>
        <span className="card-leaf__sign t-meta" aria-hidden="true">
          {words.card.details}
          <BrushLine />
        </span>
      </FoundLine>
      <button type="button" className="card-leaf__door" ref={door} inert={isOpen} aria-expanded={isOpen} onClick={open}>
        <span className="visually-hidden">
          {words.card.details}: {talk.title}
        </span>
      </button>
    </div>
  );
  return (
    <FaceCard design="leaf" face={face} sign={way.sign} isUp={way.isUp} foot={way.foot}>
      <FaceRises face={face} shut={way.under ? way.under(shut) : shut} read={read}>
        <h2 className="face__title t-highlight">
          <a href={`/talks/${talk.id}`} lang={langOf(talk.title)}>
            <Marked text={talk.title} marks={finds.title} />
          </a>
        </h2>
      </FaceRises>
      {way.theater}
    </FaceCard>
  );
}

/**
 * The card opens, or folds (apply). Where it is higher open (card-leaf.css), and by no more than its words need (--needs),
 * what is under it glides, and its paper and what stands at its foot go along.
 */
function grow(card, apply) {
  const was = card.offsetHeight;
  makeRoomFor(card, () => {
    card.style.setProperty('--needs', '0px');
    apply();
    const words = card.querySelector('.card-leaf__told .soft-scroll__view');
    const lacks = words.scrollHeight - words.clientHeight - parseFloat(words.style.getPropertyValue('--pushed') || 0);
    card.style.setProperty('--needs', `${was + Math.max(0, lacks)}px`);
  });
  const by = was - card.offsetHeight;
  if (!by || prefersReducedMotion()) return;
  const way = { duration: ms('--dur-unfold'), easing: token('--ease-unfold') };
  card.querySelector('.face__sheet').animate({ marginBottom: [`${-by}px`, '0px'] }, way);
  card.querySelectorAll('.face__foot, .face__rest').forEach((el) => el.animate({ transform: [`translateY(${by}px)`, 'none'] }, way));
}
