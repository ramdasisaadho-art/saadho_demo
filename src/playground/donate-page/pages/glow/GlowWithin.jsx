import { useCallback, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useFocusCount } from '#lib/hooks.js';
import { GlowLight } from './GlowLight.jsx';
import { PICTURES } from './pictures.js';
import './glow-within.css';

/**
 * What giving does in the one who gives. She sits with closed eyes, and the light is in her: first only at her heart; with each of the four it
 * reaches further, to her face, to all of her, and at the last over the edge of her into the garden round her. The picture stays while one
 * scrolls through, and the words stand beside it one at a time, first the section's own, then each gift's.
 */
export function GlowWithin({ dana }) {
  const steps = useRef([]);
  const line = useCallback(() => window.innerHeight * 0.55, []);
  const at = Math.max(1, useFocusCount(steps, line)) - 1;
  const stateOf = (i) => cx('glow-within__words', i === at && 'is-here', i < at && 'is-past');
  return (
    <section className="glow-within page-part" data-nav="dark" aria-labelledby="glow-within-title" style={{ '--steps': dana.items.length + 1, '--gifts': at }}>
      <div className="glow-within__stays">
        <GlowLight className="glow-within__light" picture={PICTURES.within}>
          <span className="glow-light__dark glow-within__edge" />
        </GlowLight>
        <div className="container glow-within__stand">
          <header className={stateOf(0)}>
            <p className="glow-scene__eyebrow t-label">{dana.eyebrow}</p>
            <h2 className="glow-scene__title t-title" id="glow-within-title">{dana.heading}</h2>
            <p className="glow-scene__text t-body">{dana.intro}</p>
          </header>
          {dana.items.map(({ title, hindi, text }, i) => (
            <div key={title} className={stateOf(i + 1)}>
              <h3 className="glow-within__name t-title">{title}</h3>
              <p className="glow-within__hindi t-hindi" lang="hi">{hindi}</p>
              <p className="glow-scene__text t-body">{text}</p>
            </div>
          ))}
        </div>
      </div>
      {/* Where along the way each of them has its turn */}
      {[0, ...dana.items.map((_, i) => i + 1)].map((i) => (
        <span key={i} ref={(el) => (steps.current[i] = el)} className="glow-within__step" style={{ '--i': i }} />
      ))}
    </section>
  );
}
