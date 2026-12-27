import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward } from '#components/talks/TalkWords.jsx';
import { FaceSays } from '#sections/Talks/card/FaceSays.jsx';
import { CardLeaf } from '#sections/Talks/found/CardLeaf.jsx';
import { TheaterAtFoot } from '#components/talks/theater/UnderFilm.jsx';
import { useToTheater } from './useToTheater.jsx';

/**
 * A found talk as the site has it (CardLeaf), with a second way of watching. The same in every version: under a video that plays stand
 * "Go on in the theater" and "Details", in the place of the lines, and at the foot of the open card "Theater". What else there is, is the
 * version's: way({ talk, tells, at, isFirst, isOpen, isOn, enter, here, from }) → any of CardLeaf's { sign, line, under(line), moment }
 *   at:            the second of the moment the closed card quotes; undefined where it quotes something else
 *   enter(e, at):  into the theater, at a second or where the video is;  here(at): plays it in its card
 *   from:          the second his sentence begins at, by the one a moment is told with
 * A talk with nothing to read has no way there, and is as it is today.
 */
export function ResultCard({ find: { hit, talk, from }, asked, way, isFirst, want, onGo }) {
  const { words } = useTalksContext();
  function useWay({ face, tells }) {
    const { film, isOn, enter, back, theater } = useToTheater({ talk, face, asked, want, onGo });
    if (talk.isUnread) return { film };
    const { isOpen } = face;
    const at = tells.kind === 'said' ? from.get(tells.at) : undefined;
    const drawn = way({ talk, tells, at, isFirst, isOpen, isOn, enter, here: film.play, from: (second) => from.get(second) ?? second });
    const says = drawn.under ?? ((line) => line);
    return {
      ...drawn,
      film,
      theater,
      foot: (
        <>
          <TalkOnward talk={talk} label={words.card.open} second />
          <TheaterAtFoot talk={talk} way={{ onClick: (e) => enter(e, isOn ? undefined : at) }} />
        </>
      ),
      under: (line) => <FaceSays face={{ ...face, playing: { isOn } }} way={{ ref: back, onClick: (e) => enter(e) }} first={says(line)} readOn={words.card.details} />,
    };
  }
  return <CardLeaf hit={hit} talk={talk} asked={asked} useWay={useWay} />;
}
