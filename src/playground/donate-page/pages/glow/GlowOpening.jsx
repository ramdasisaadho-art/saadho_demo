import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import { useEffect, useState } from 'react';
import { GlowLight } from './GlowLight.jsx';
import { PICTURES } from './pictures.js';
import './glow-opening.css';

/** The first screen: it is dark, and gold burns where Gurudev pours; the light goes up into his face. */
export function GlowOpening({ words, onGift, buttonRef }) {
  // The dark is seen first, for a breath
  const [isTime, setTime] = useState(false);
  const [isLit, setLit] = useState(false);
  useEffect(() => {
    const wait = setTimeout(() => setTime(true), 450);
    return () => clearTimeout(wait);
  }, []);
  // "Dāna: A Sacred Offering", on two lines
  const [name, line] = words.form.heading.split(': ');
  const { button } = words.prayer;
  return (
    <section className="glow-opening page-part" data-nav="dark" aria-labelledby="glow-name">
      <GlowLight className="glow-opening__light" picture={PICTURES.opening} lit={isTime} onLit={() => setLit(true)} first />
      <div className="container glow-opening__stand">
        <h1 className="glow-opening__name t-display" id="glow-name">
          {name}
          <span className="visually-hidden">: </span>
          <span className="glow-opening__line t-title">{line}</span>
        </h1>
        <div className={cx('glow-opening__words glow-words', isLit && 'is-lit')}>
          <p className="t-body">{words.dana.quote.text}</p>
          <Button ref={buttonRef} iconAfter={<ArrowIcon />} onClick={() => onGift(button)}>{button.label}</Button>
          <p className="glow-opening__note t-meta">{words.hero.note}</p>
        </div>
      </div>
    </section>
  );
}
