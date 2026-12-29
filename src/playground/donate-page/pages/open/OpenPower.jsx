import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { useMediaQuery } from '#lib/hooks.js';
import { prefersReducedMotion, px } from '#lib/motion.js';
import { unfold } from '#lib/unfold.js';
import { POWER } from './photos.js';
import './open-power.css';

const TITLE = 'power-title';
const GIFTS = 'power-gifts';
/** So much of the photograph is left in sight over the open sheet, at least: his face. */
const FACE = 150;

/**
 * The inner power of Dāna. Gurudev with folded hands, from edge to edge; on the photograph's foot lies a slip of paper with one sentence, which is a
 * button. Pressed, the paper rises over the photograph up to his hands, and the four gifts are written on it. The page over it stays where it is, both
 * ways (lib/unfold.js). On a laptop he is at the left, and the paper lies open beside him from the start.
 */
export function OpenPower({ words }) {
  const { sanskrit, eyebrow, heading, quote, intro, items } = words;
  const sheet = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const isWide = useMediaQuery('(min-width: 861px)');
  // "In our tradition, …" and "Its deepest work happens inside the giver:"
  const cut = intro.indexOf('. ') + 1;
  const [first, second] = [intro.slice(0, cut), intro.slice(cut + 1)];

  function turn() {
    const roof = px('--nav-h');
    unfold(sheet.current, () => flushSync(() => setOpen(!isOpen)), { top: () => roof });
    if (isOpen) return;
    // It opens upwards: where that is out of the window, the page comes down with it
    const over = roof + FACE - sheet.current.offsetTop - sheet.current.offsetParent.getBoundingClientRect().top;
    if (over > 1) window.scrollBy({ top: -over, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }

  const said = (
    <>
      <span className="dana-open-power__first t-body-s">{first}</span>
      <span className="dana-open-power__second t-statement-m">{second}</span>
    </>
  );
  return (
    <section className="dana-open-power" id="power" aria-labelledby={TITLE} data-open={isOpen || undefined} style={{ '--at': POWER.at, '--at-wide': POWER.wide }}>
      <div className="dana-open-power__scene" data-nav="dark">
        <Photo className="dana-open-power__photo" photo={{ ...POWER, position: 'var(--here)' }} sizes="(min-width: 861px) 50vw, 180vw" />
        <div className="dana-open-power__words">
          <p className="dana-open-power__sanskrit t-hindi" lang="sa">{sanskrit}</p>
          <p className="dana-open-power__eyebrow t-label">{eyebrow}</p>
          <h2 className="t-title" id={TITLE}>{heading}</h2>
          <Quote className="dana-open-power__quote" quote={quote.text} name={quote.name} size="s" marks />
        </div>
      </div>
      <div ref={sheet} className="dana-open-power__sheet" data-open={isOpen || undefined}>
        {isWide ? (
          <p className="dana-open-power__head">{said}</p>
        ) : (
          <button type="button" className="dana-open-power__head" aria-expanded={isOpen} aria-controls={GIFTS} onClick={turn}>
            {said}
            <span className="dana-open-power__sign"><PenIcon name="close" /></span>
          </button>
        )}
        <ul className="dana-open-power__gifts" id={GIFTS}>
          {items.map(({ title, hindi, text }, i) => (
            <li key={title} style={{ '--i': i }}>
              <h3 className="t-heading">
                {title} <span className="dana-open-power__hindi" lang="hi">{hindi}</span>
              </h3>
              <p className="t-body-s">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
