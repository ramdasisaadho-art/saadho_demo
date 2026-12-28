import { useLayoutEffect, useRef } from 'react';
import { Ending, Says } from '../tools/shared/article-end/Ending.jsx';
import './pale-blessing.css';

/** The blessing in very large, pale letters, as wide as the text whatever it says, and the name small at its feet. */
export function PaleBlessing({ signed, ...given }) {
  const line = useRef(null);
  // How wide it is in its own letters: from that its CSS has their size
  useLayoutEffect(() => {
    const el = line.current;
    if (!el) return;
    document.fonts.ready.then(() => el.style.setProperty('--ems', (el.offsetWidth / parseFloat(getComputedStyle(el).fontSize)).toFixed(3)));
  }, [signed?.blessing]);
  return (
    <Ending {...given} className="pale-blessing">
      {signed?.blessing && <Says at={100} as="t-display" className="pale-blessing__blessing"><span ref={line}>{signed.blessing}</span></Says>}
      {signed?.name && <Says at={1500} as="t-heading" className="pale-blessing__name">{signed.name}</Says>}
    </Ending>
  );
}
