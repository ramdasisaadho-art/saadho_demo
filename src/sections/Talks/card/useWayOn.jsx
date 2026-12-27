import { TalkOnward } from '#components/talks/TalkWords.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TheaterSign } from '../theater/TheaterSign.jsx';
import { TheaterAtFoot } from '../theater/UnderFilm.jsx';
import { useTheater } from '../theater/useTheater.jsx';

/**
 * The way into the theater as a card of the list has it: on the still, under the film that plays, and at the foot of the open card. The
 * keyboard comes back to the one of them that is in sight (ref).
 * isNamed: the sign on the still says its name
 * Returns { sign, foot: FaceCard's;  way: FaceSays';  theater: to be drawn within the card }; nothing for a talk without words to read
 */
export function useWayOn(face, { isNamed } = {}) {
  const { words } = useTalksContext();
  const to = useTheater(face);
  if (!to) return {};
  const { way, theater } = to;
  const { talk, isOpen, playing } = face;
  const { ref, ...pressed } = way;
  return {
    way,
    theater,
    sign: <TheaterSign talk={talk} isNamed={isNamed} {...pressed} ref={isOpen || playing.isOn ? undefined : ref} inert={playing.isOn} />,
    foot: (
      <>
        <TalkOnward talk={talk} label={words.card.open} second />
        <TheaterAtFoot talk={talk} way={{ ...pressed, ref: isOpen ? ref : undefined }} />
      </>
    ),
  };
}
