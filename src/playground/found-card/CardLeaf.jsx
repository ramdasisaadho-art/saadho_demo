import { useEffect } from 'react';
import { flushSync } from 'react-dom';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { SoftScroll } from '#components/SoftScroll.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { langOf, monthOf } from '#lib/talks/tell.js';
import { FaceCard } from '#sections/Talks/card/FaceCard.jsx';
import { useFace } from '#sections/Talks/card/useFace.js';
import '#sections/Talks/card/face-rises.css';
import { makeRoomFor } from '#studies/talks/found/makeRoomFor.js';
import { useFinds } from '#studies/talks/found/useFinds.js';
import { useSaid } from '#studies/talks/found/useSaid.js';
import { FoundLine } from './FoundLine.jsx';
import { FoundParts, partsOf } from './FoundParts.jsx';
import { bestOf } from './told.js';
import './card-leaf.css';

/** This long (ms) a press waits for the words said to be fetched, so that they open whole. */
const PATIENCE = 600;

/**
 * A talk that was found is the same card as in the list of talks (card/CardDetails.jsx), closed and open: where that
 * has the first words of what was asked, this has the words that were found, and "Details" in the place of "Read on".
 * The film draws back into its corner, the title rises, and under it stands each thing that was found. The card is as
 * high as it was, but where its film is small and leaves too little room to read in: there it is taller while it is
 * open, and what stands under it makes room. A moment that is pressed turns it back, and the film plays from there.
 */
export function CardLeaf({ hit, talk, asked, onFilm }) {
  const { words } = useTalksContext();
  const finds = useFinds(hit, talk, asked);
  const own = useFace({ talk });
  const face = { ...own, turn: () => grow(own.card.current, () => flushSync(own.turn)) };
  const { isOpen, film, door } = face;
  const said = useSaid(finds.said, isOpen);

  async function open() {
    await Promise.race([said.read(), new Promise((late) => setTimeout(late, PATIENCE))]);
    if (door.current) face.turn();
  }
  function goTo(at) {
    face.turn();
    film.film.play(at);
  }

  const { on } = film.film;
  useEffect(() => {
    onFilm?.(hit.id, on);
  }, [on, hit.id, onFilm]);

  return (
    <FaceCard design="leaf" face={face}>
      <div className="face-rises face__moves">
        <h2 className="face__title t-highlight">
          <a href={`/talks/${talk.id}`} lang={langOf(talk.title)}>
            <Marked text={talk.title} marks={finds.title} />
          </a>
        </h2>
        <div className="face-rises__slot">
          <div className="face-rises__words" inert={!isOpen}>
            <SoftScroll className="card-leaf__told" on={isOpen} label={words.card.aboutTalk} ref={face.told}>
              <FoundParts parts={partsOf({ talk, finds, said, goTo })}>
                <p className="card-leaf__when t-meta">{monthOf(talk.published)}</p>
              </FoundParts>
            </SoftScroll>
          </div>
          <div className="card-leaf__shut" aria-hidden={isOpen || undefined}>
            <FoundLine tells={bestOf(finds)}>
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
        </div>
      </div>
    </FaceCard>
  );
}

/** Where an open card is higher than a closed one, what is under it glides, and its paper and what stands at its foot go along. */
function grow(card, apply) {
  const was = card.offsetHeight;
  makeRoomFor(card, apply);
  const by = was - card.offsetHeight;
  if (!by || prefersReducedMotion()) return;
  const way = { duration: ms('--dur-unfold'), easing: token('--ease-unfold') };
  card.querySelector('.face__sheet').animate({ marginBottom: [`${-by}px`, '0px'] }, way);
  card.querySelectorAll('.face__foot, .face__rest').forEach((el) => el.animate({ transform: [`translateY(${by}px)`, 'none'] }, way));
}
