import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { FlowSheet } from '../read/sheet/FlowSheet.jsx';
import { useReading } from '../read/useReading.jsx';
import { useSentences } from '../read/useSentences.js';
import { useTalksContext } from '../TalksContext.js';
import { useSharing } from '../useSharing.jsx';
import { inTopLayer } from './inTopLayer.js';
import { saidIn } from './useTheater.jsx';
import './theater.css';

const NONE = [];

/**
 * The theater over a page with other talks: the sheet of a talk's own page (../read/, "The room"), given the film of a
 * card or a row. What that page has in its HTML is fetched here, and the film is lifted another way (inTopLayer.js); all else is the same.
 * talk; playing: its film (usePlaying);  box: a ref to what is lifted;  door: useTheater's
 * asked: { q, at }, the words that were searched for, or null;  isIn: it is open, or is to be;  onUp(isUp): the film has been lifted, or is home
 */
export default function Theater({ talk, playing, box, door, asked, isIn, onUp }) {
  const { words, features } = useTalksContext();
  const { said, isLost } = useSaid(talk, isIn);
  const { share, panel } = useSharing(talk);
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
      {panel(playing.second)}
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
