import { useEffect, useRef, useState } from 'react';
import { MoreLink } from '#components/MoreLink.jsx';
import { rupees } from '../../given/giving.js';
import { cx } from '#lib/cx.js';
import { drawn } from '#lib/motion.js';
import { GlowLight } from './GlowLight.jsx';
import { PICTURES } from './pictures.js';
import './glow-dawn.css';

/**
 * The offering is received. It is dark; then a light on the horizon, and from it the day: over the hills, up into the sky and down over the paper
 * the page ends in, where the thanks are written. The one bright place of the page.
 */
export function GlowDawn({ ref, done, gift, onAgain }) {
  const title = useRef(null);
  const [isDay, setDay] = useState(false);
  useEffect(() => {
    let isHere = true;
    title.current.focus({ preventScroll: true });
    // The dark is seen first, and in it the one light
    const wait = setTimeout(() => drawn().then(() => isHere && setDay(true)), 1100);
    return () => {
      isHere = false;
      clearTimeout(wait);
    };
  }, []);
  const { amount, cause, monthly } = gift.summary;
  return (
    <section ref={ref} className={cx('glow-dawn page-part', isDay && 'is-day')} aria-labelledby="glow-dawn-title">
      <div className="glow-dawn__sky" data-nav="dark" />
      <GlowLight className="glow-dawn__light" picture={PICTURES.dawn} lit={isDay}>
        <span className="glow-dawn__foot" />
        <span className="glow-dawn__blush" />
      </GlowLight>
      <div className="container glow-dawn__stand">
        <p className="glow-dawn__sum t-label">{rupees(amount)} · {cause.name}</p>
        <h2 ref={title} tabIndex={-1} className="glow-dawn__title t-title" id="glow-dawn-title">{done.title}</h2>
        <p className="glow-dawn__text t-lede">{monthly ? done.monthly : done.text}</p>
        <MoreLink label={done.again} onClick={onAgain} className="glow-dawn__again" />
      </div>
    </section>
  );
}
