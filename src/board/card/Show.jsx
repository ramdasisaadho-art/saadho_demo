import { useEffect, useMemo, useRef } from 'react';
import { afterTransitions } from '#lib/motion.js';
import { useSize } from '../../playground/tools/useSize.js';
import { Layer } from './Layer.jsx';
import { CLOSE } from './look.js';
import { useLayers } from './useLayers.js';
import './show.css';

/**
 * The version on show, alive: a small thing close up, anything else on its screens. It keeps its height whatever is shown, so that the page
 * under it stays where it is.
 * look: seenOf's (look.js);  stage: useStage's;  hrefOf(view): the address of a screen;  onHear(what, detail): went, leads (Alone.jsx)
 */
export function Show({ piece, version, look, stage, address, hrefOf, onHear }) {
  const box = useRef(null);
  const size = useSize(box);
  const isClose = look.view === CLOSE;
  const props = useMemo(() => ({ piece, version, look, address }), [piece, version, look, address]);
  const { layers, onReady, onGone } = useLayers(`${piece.name} ${isClose}`, props);
  const isLeaving = layers.some((one) => one.isLeaving);
  useEffect(() => {
    if (!isLeaving) return undefined;
    let isOver = false;
    afterTransitions(box.current).then(() => isOver || onGone());
    return () => {
      isOver = true;
    };
  }, [isLeaving, onGone]);
  return (
    <div className="show" ref={box}>
      {size && layers.map(({ id, isOn, isLeaving: leaves, props: own }) => (
        <Layer key={id} {...own} {...{ id, size, isOn, stage, hrefOf, onReady }} isLeaving={leaves} onHear={isOn ? onHear : undefined} />
      ))}
    </div>
  );
}
