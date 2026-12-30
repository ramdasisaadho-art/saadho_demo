import { useEffect, useState } from 'react';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { CAUSE_PHOTOS } from './photos.js';
import './beside-held.css';

// Scrolled this far, as a share of the window, the page is wanted again
const FAR = 0.4;

/**
 * While one writes about oneself in the column, the photograph beside it is that of what one gives to, wherever the page is. It goes as soon as one scrolls on.
 * isOn: the column has turned;  frame: the ref of its place, out of which the thanks grows
 */
export function BesideHeld({ cause, isOn, frame }) {
  const [isLeft, setLeft] = useState(false);
  useEffect(() => {
    if (!isOn) return undefined;
    setLeft(false);
    const from = window.scrollY;
    const onScroll = () => Math.abs(window.scrollY - from) > FAR * window.innerHeight && setLeft(true);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isOn]);
  return (
    <div className="beside-held" aria-hidden="true">
      <div className={cx('beside-held__frame', isOn && !isLeft && 'is-on')} ref={frame}>
        <Photo photo={{ ...CAUSE_PHOTOS[cause], alt: '' }} sizes="62vw" />
      </div>
    </div>
  );
}
