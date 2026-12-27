import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import { afterTransitions } from '#lib/motion.js';
import { usePieces } from '../../playground/tools/pieces.js';
import { useSize } from '../../playground/tools/useSize.js';
import { highOf } from './heights.js';
import { Layer } from './Layer.jsx';
import { CLOSE, roomsOf, seenOf } from './look.js';
import { useLayers } from './useLayers.js';
import './show.css';

/**
 * The version on show, alive: a small thing close up, anything else on its screens. It is as high as the tallest
 * of what was made together needs, so that there is no empty room and nothing under it moves from one to the next (heights.js); once something taller was
 * seen it stays as high.
 * versions: the card's;  look: seenOf's (look.js);  stage: useStage's;  hrefOf(view): the address of a screen;  onHear(what, detail): went, leads (Alone.jsx)
 */
export function Show({ piece, version, versions, look, isNarrow, stage, address, hrefOf, onHear }) {
  const box = useRef(null);
  const most = useRef(null);
  const small = useRef(null);
  const size = useSize(most);
  const close = useSize(small);
  const pieces = usePieces();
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

  const [measured, onMeasured] = useReducer((n) => n + 1, 0);
  const ready = useCallback((id) => {
    onReady(id);
    onMeasured();
  }, [onReady]);
  const been = useRef(new Set());
  been.current.add(piece.name);
  const high = useMemo(() => size && close && (Math.max(...versions.filter((one) => been.current.has(one.piece)).map((one) => {
    const { view } = seenOf(address, pieces[one.piece], one.version, isNarrow);
    return view === CLOSE ? close.height : highOf(pieces[one.piece], one.version, roomsOf(view), size);
  })) || size.height), [measured, size, close, versions, pieces, piece, address, isNarrow]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="show" ref={box} style={{ height: high }}>
      <span className="show__most" ref={most} />
      <span className="show__most show__most--close" ref={small} />
      {high && layers.map(({ id, isOn, isLeaving: leaves, props: own }) => (
        <Layer key={id} {...own} {...{ id, size, high, isOn, stage, hrefOf }} onReady={ready} isLeaving={leaves} onHear={isOn ? onHear : undefined} />
      ))}
    </div>
  );
}
