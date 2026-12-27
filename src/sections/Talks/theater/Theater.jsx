import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { FlowSheet } from '#components/talks/read/sheet/FlowSheet.jsx';
import { useReading } from '#components/talks/read/useReading.jsx';
import { useSentences } from '#components/talks/read/useSentences.js';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { useShare } from '#components/talks/useShare.js';
import { useFetched } from '#lib/useFetched.js';
import { inTopLayer } from './inTopLayer.js';
import { saidIn } from './useTheater.jsx';
import './theater.css';

// Only for someone who shares
const importPanel = () => import('#components/talks/SharePanel.jsx');
const NONE = [];

/* TODO(component, mid): the share panel is brought in here just as in components/talks/TalkPage.jsx: importPanel,
   useFetched, an effect that fetches it once something is asked for, and <SharePanel key={asked.line?.at ?? 'talk'} …>.
   Make one component of it beside SharePanel.jsx (<Sharing talk asked second onEnd />, with its `fetch` for the pointer
   that comes near) and use it in both, so that a change to sharing reaches the theater. */
/**
 * The theater over the list of talks: the sheet of a talk's own page (components/talks/read/, "The room"), given a card's film. What that page has in its HTML
 * is fetched here, and the film is lifted another way (inTopLayer.js); all else is the same.
 * talk; playing: its film (usePlaying);  box: a ref to what is lifted;  door: useTheater's
 * isIn: it is open, or is to be;  onUp(isUp): the film has been lifted, or is home
 */
export default function Theater({ talk, playing, box, door, isIn, onUp }) {
  const { words, features } = useTalksContext();
  const { said, isLost } = useSaid(talk, isIn);
  const { share, asked, end } = useShare(talk);
  const [SharePanel, fetchPanel] = useFetched(importPanel);
  useEffect(() => {
    if (asked) fetchPanel();
  }, [asked, fetchPanel]);

  const reading = useReading({
    said: said ?? NONE,
    fetched: useMemo(() => said?.map(({ lines }) => lines), [said]),
    film: playing,
    asked: null,
    share: features.line ? share : undefined,
    shareTalk: features.share ? share : undefined,
  });
  const given = {
    ...reading,
    words: { ...reading.words, title: `${words.theater.name}: ${talk.title}` },
    text: { ...reading.text, isLost },
    talk,
    page: useMemo(() => ({ film: box, lifts: inTopLayer(onUp) }), [box, onUp]),
  };
  const sentences = useSentences(given);
  return createPortal(
    <>
      <FlowSheet {...given} sentences={sentences} door={door} />
      {asked && SharePanel && <SharePanel key={asked.line?.at ?? 'talk'} talk={talk} {...asked} second={playing.second} onEnd={end} />}
    </>,
    document.body,
  );
}

/** What is said in it, or null until it has come; isLost: it couldn't be fetched. It is asked for again as one goes in. */
function useSaid(talk, isIn) {
  const [said, setSaid] = useState(null);
  const [isLost, setLost] = useState(false);
  useEffect(() => {
    if (said) return undefined;
    let isHere = true;
    setLost(false);
    saidIn(talk).then((all) => isHere && setSaid(all), () => isHere && setLost(true));
    return () => {
      isHere = false;
    };
  }, [talk, isIn, said]);
  return { said, isLost };
}
