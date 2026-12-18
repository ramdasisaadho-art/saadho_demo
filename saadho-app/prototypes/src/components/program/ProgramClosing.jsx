import { useRef } from 'react';
import { useInView } from '../../lib/hooks.js';
import { cx } from '../../lib/cx.js';
import { ClosingCall } from '../ClosingCall.jsx';
import { Ornament } from '../icons/Ornament.jsx';
import { Lamplight } from './Lamplight.jsx';
import './program-closing.css';

/**
 * A program page's last word: the closing call (ClosingCall), on the paper the painted footer's
 * sky follows, with the content's painting or brush marker over its line.
 *
 * A painting (a Shivalinga, for a program of Shiva's) lies on its own paper, which fades into
 * the page's at its edges; as the close comes into view it comes up, settling a little, and a
 * lamp's light comes up around it, then breathes. Without one, the marker: the flame, the one
 * the page keeps for a lamp, is lit the same way: put down in gold, its light coming up around
 * it. The Invitation at the top lit the diya; at the end only its flame is left, kept burning
 * for the reader to carry into the 21 days. Another marker (a dot, a drop) is put down unlit;
 * without either this is the plain call.
 *
 * text, note?, cta?: as ClosingCall; painting?: { src, alt?, width?, height?, blank? } (assets.js
 * PAINTINGS; `blank` is its paper above and below its subject, as shares of its height: the
 * close takes it back so the subject sits --icon-gap-above and -below from what is round it); mark?: 'dot' | 'drop' | 'flame' (icons/Ornament), drawn when there is no painting.
 */
export function ProgramClosing({ painting, mark, ...call }) {
  const ref = useRef(null);
  const lit = useInView(ref, painting ? 0.5 : 0.8);
  const crown = painting ? (
    <div ref={ref} className="program-closing__lamp program-closing__lamp--painting">
      <Lamplight lit={lit} />
      <img
        className={cx('program-closing__painting', lit && 'is-lit')}
        src={painting.src}
        alt={painting.alt ?? ''}
        width={painting.width}
        height={painting.height}
        loading="lazy"
        decoding="async"
        style={
          painting.blank && painting.width && painting.height
            ? {
                '--painting-blank-top': painting.blank.top,
                '--painting-blank-bottom': painting.blank.bottom,
                '--painting-ratio': painting.height / painting.width,
              }
            : undefined
        }
      />
    </div>
  ) : (
    mark && (
      <div ref={ref} className="program-closing__lamp" aria-hidden="true">
        {mark === 'flame' && <Lamplight lit={lit} />}
        <Ornament className="program-closing__mark" name={mark} drawn={lit} />
      </div>
    )
  );
  return <ClosingCall {...call} mark={crown} className="program-closing" />;
}
