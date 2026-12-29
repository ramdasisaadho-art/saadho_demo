import { useRef } from 'react';
import { Emblem } from '#components/icons/Emblem.jsx';
import { useInView } from '#lib/hooks.js';
import { ClosingCall } from '#sections/Closing/ClosingCall.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import './field-closing.css';

/** The page's last words, under the emblem of seva in its light. */
export function FieldClosing({ heading, line, button }) {
  const mark = useRef(null);
  const isLit = useInView(mark, 0.8);
  return (
    <ClosingCall
      text={heading}
      note={line}
      cta={{ label: button.label, href: button.to }}
      mark={
        <div className="field-closing" ref={mark}>
          <Lamplight lit={isLit} />
          <Emblem name="seva" drawn={isLit} className="field-closing__emblem" />
        </div>
      }
    />
  );
}
