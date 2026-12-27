import { useTalksContext } from '#components/talks/TalksContext.js';
import { FaceSays } from '#sections/Talks/card/FaceSays.jsx';
import { CardLeaf } from '#sections/Talks/found/CardLeaf.jsx';
import { waysFound } from '#sections/Talks/found/useWayFound.jsx';
import { useToTheater } from './useToTheater.jsx';

/**
 * A found talk as the site has it (CardLeaf), and its way into the theater as the site draws it (waysFound), with a silent player in YouTube's
 * place. A version that wasn't picked draws some of that another way: way({ talk, tells, at, isFirst, isOpen, isOn, enter, here, from }) → any of
 * CardLeaf's { sign, line, under(line), moment }; without `way` it is the site's own.
 *   at:            the second of the moment the closed card quotes; undefined where it quotes something else
 *   enter(e, at):  into the theater, at a second or where the video is;  here(at): plays it in its card
 *   from:          the second his sentence begins at, by the one a moment is told with
 * A talk with nothing to read has no way there.
 */
export function ResultCard({ find: { hit, talk, from }, asked, way, isFirst, want, onGo }) {
  const { words } = useTalksContext();
  const sentence = (second) => from.get(second) ?? second;
  function useWay({ face: given, tells }) {
    const { film, isOn, enter, back, theater } = useToTheater({ talk, face: given, asked, want, onGo });
    if (talk.isUnread) return { film };
    const face = { ...given, playing: { isOn } };
    const to = (moment) => ({ onClick: (e) => enter(e, moment && sentence(moment.at)) });
    const own = { ...waysFound({ face, tells, theater: { to, ref: back }, words }), film, theater };
    if (!way) return own;
    const at = tells.kind === 'said' ? sentence(tells.at) : undefined;
    const { under = (line) => line, line, ...drawn } = way({ talk, tells, at, isFirst, isOpen: face.isOpen, isOn, enter, here: film.play, from: sentence });
    return { ...own, ...drawn, line, under: (it) => <FaceSays face={face} way={{ ...to(), ref: back }} first={under(it)} readOn={words.card.details} /> };
  }
  return <CardLeaf hit={hit} talk={talk} asked={asked} useWay={useWay} />;
}
