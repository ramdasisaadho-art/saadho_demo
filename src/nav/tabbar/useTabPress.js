import { useRef, useState } from 'react';
import { afterTransitions } from '#lib/motion.js';

/**
 * A phone can wait for a finger to lift before applying :active. Sink on contact instead.
 * Even a quick tap gets its full downstroke, without making the click wait. A scroll, a
 * cancelled press or losing focus lets go immediately. A second tap owns its own release.
 */
export function useTabPress(drawing) {
  const [pressed, setPressed] = useState(false);
  const hold = useRef(null);
  const start = () => {
    hold.current = {};
    setPressed(true);
  };
  const cancel = () => {
    hold.current = null;
    setPressed(false);
  };
  const release = () => {
    const mine = hold.current;
    if (!mine) return;
    // The underline and the waves may still be moving from the previous tap.
    const icon = drawing.current;
    afterTransitions(icon, (t) => t.effect.target === icon && t.transitionProperty === 'transform').then(() => {
      if (hold.current === mine) cancel();
    });
  };
  return {
    'data-pressed': pressed || undefined,
    onPointerDown: (e) => {
      if (e.isPrimary && e.button === 0) start();
    },
    onPointerUp: (e) => {
      if (e.isPrimary && e.button === 0) release();
    },
    onPointerLeave: (e) => {
      if (e.isPrimary && e.buttons) cancel();
    },
    onPointerCancel: cancel,
    onBlur: cancel,
    onKeyDown: (e) => {
      if (!e.repeat && (e.key === 'Enter' || (e.key === ' ' && e.currentTarget.tagName === 'BUTTON'))) start();
    },
    onKeyUp: (e) => {
      if (e.key === 'Enter' || e.key === ' ') release();
    },
  };
}
