import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useFetched } from '#lib/useFetched.js';
import { FlowSheet } from '../read/sheet/FlowSheet.jsx';
import { useReading } from '../read/useReading.jsx';
import { useSentences } from '../read/useSentences.js';
import { useTalksContext } from '../TalksContext.js';
import { useShare } from '../useShare.js';
import { inTopLayer } from './inTopLayer.js';
import { saidIn } from './useTheater.jsx';
import './theater.css';

// Only for someone who shares
const importPanel = () => import('../SharePanel.jsx');
const NONE = [];

/* TODO(component, mid): the share panel is brought in here just as in components/talks/TalkPage.jsx: importPanel,
   useFetched, an effect that fetches it once something is asked for, and <SharePanel key={asked.line?.at ?? 'talk'} …>.
   Make one component of it beside SharePanel.jsx (<Sharing talk asked second onEnd />, with its `fetch` for the pointer
   that comes near) and use it in both, so that a change to sharing reaches the theater. */
/**
 * The theater over a page with other talks: the sheet of a talk's own page (../read/, "The room"), given the film of a
 * card or a row. What that page has in its HTML is fetched here, and the film is lifted another way (inTopLayer.js); all else is the same.
 * talk; playing: its film (usePlaying);  box: a ref to what is lifted;  door: useTheater's
 * asked: { q, at }, the words that were searched for, or null;  isIn: it is open, or is to be;  onUp(isUp): the film has been lifted, or is home
 */
export default function Theater({ talk, playing, box, door, asked, isIn, onUp }) {
  const { words, features } = useTalksContext();
  const { said, isLost } = useSaid(talk, isIn);
  const { share, asked: sharing, end } = useShare(talk);
  const [SharePanel, fetchPanel] = useFetched(importPanel);
  useEffect(() => {
    if (sharing) fetchPanel();
  }, [sharing, fetchPanel]);

  const reading = useReading({
    said: said ?? NONE,
    fetched: useMemo(() => said?.map(({ lines }) => lines), [said]),
    film: playing,
    asked,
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
      {sharing && SharePanel && <SharePanel key={sharing.line?.at ?? 'talk'} talk={talk} {...sharing} second={playing.second} onEnd={end} />}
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
