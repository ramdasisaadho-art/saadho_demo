import { useRef } from 'react';
import { useInView } from '../../lib/hooks.js';
import { ClosingCall } from '../ClosingCall.jsx';
import { Ornament } from '../icons/Ornament.jsx';
import { Lamplight } from './Lamplight.jsx';
import './program-closing.css';

/**
 * A program page's last word: the closing call (ClosingCall), on the paper the painted footer's
 * sky follows, with the content's brush marker over its line. The flame, the one the page
 * keeps for a lamp, is lit: as the close comes into view it is put down in gold, and a lamp's
 * light comes up around it, then breathes. The Invitation at the top lit the diya; at the end
 * only its flame is left, kept burning for the reader to carry into the 42 days. Another
 * marker (a dot, a drop) is put down unlit; without one this is the plain call.
 *
 * text, note?, cta?: as ClosingCall; mark?: 'dot' | 'drop' | 'flame' (icons/Ornament).
 */
export function ProgramClosing({ mark, ...call }) {
  const ref = useRef(null);
  const lit = useInView(ref, 0.8);
  const lamp = mark && (
    <div ref={ref} className="program-closing__lamp" aria-hidden="true">
      {mark === 'flame' && <Lamplight lit={lit} />}
      <Ornament className="program-closing__mark" name={mark} drawn={lit} />
    </div>
  );
  return <ClosingCall {...call} mark={lamp} className="program-closing" />;
}
