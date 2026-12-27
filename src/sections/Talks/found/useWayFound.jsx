import { useTheater } from '#components/talks/theater/useTheater.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { FaceSays } from '../card/FaceSays.jsx';
import { waysOn } from '../card/useWayOn.jsx';
import { MomentWay } from './MomentWay.jsx';
import { sentenceOf } from './sentenceOf.js';

/**
 * The way into the theater as a talk that was found has it (CardLeaf, `useWay`): to the moment that is quoted, at the sentence with the word, or
 * to the one that is pressed. Its words are lit there. Gone in from the open card, one comes back to it as it was, the film held in its corner.
 */
export function useWayFound({ face, finds, tells, asked }) {
  const { words } = useTalksContext();
  const { talk, playing, film, box, isOpen, hold } = face;
  const theater = useTheater({ talk, playing, from: film.from, box, q: finds.said && asked, card: { comesOut: () => isOpen && hold() } });
  if (!theater) return {};
  return { ...waysFound({ face, tells, theater, words }), isUp: theater.isUp, theater: theater.drawn };
}

/** What of it is drawn on the card, where the theater is known: useTheater's { to, ref }. */
export function waysFound({ face, tells, theater, words }) {
  const isHis = tells.kind === 'said';
  const { way, sign, foot } = waysOn(face, theater, { isNamed: true, moment: isHis ? sentenceOf(face.talk, tells) : undefined });
  return {
    sign,
    foot,
    line: isHis ? { lead: null } : undefined,
    under: (line) => <FaceSays face={face} way={way} first={isHis ? <div className="card-leaf__his">{line}</div> : line} readOn={words.card.details} />,
    moment: (one) => <MomentWay at={one.at} {...theater.to(sentenceOf(face.talk, one))} />,
  };
}
