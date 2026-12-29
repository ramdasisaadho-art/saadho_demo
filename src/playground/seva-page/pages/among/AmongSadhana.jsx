import { useState } from 'react';
import { Photo } from '#components/Photo.jsx';
import { StepButton } from '#components/StepButton.jsx';
import { cx } from '#lib/cx.js';
import { photoOf } from './photos.js';
import { sentencesOf } from './sentences.js';
import './among-sadhana.css';

const PHOTO = photoOf('seva-cloth', 'var(--frame)');

/** Seva is sadhana: a photograph from edge to edge, and on its foot a sheet of paper that says one thing at a time. The photograph goes on a little with each. */
export function AmongSadhana({ eyebrow, heading, text }) {
  const steps = sentencesOf(text, [3, 1, 2, 2]);
  const [at, setAt] = useState(0);
  const go = (dir) => setAt((now) => Math.min(Math.max(now + dir, 0), steps.length - 1));
  return (
    <section className="among-sadhana" aria-labelledby="among-sadhana-title">
      <div className="among-sadhana__scene" style={{ '--gone': at / (steps.length - 1) }}>
        <Photo className="among-sadhana__photo" photo={PHOTO} sizes="112vw" />
      </div>
      <div className="container">
        <div className="among-sadhana__sheet">
          <p className="among-sadhana__eyebrow t-label">{eyebrow}</p>
          <h2 className="t-title" id="among-sadhana-title">{heading}</h2>
          <div className="among-sadhana__steps" aria-live="polite">
            {steps.map((step, i) => (
              <p key={step} className={cx('among-sadhana__step t-statement-m', i === at && 'is-on')} inert={i !== at}>{step}</p>
            ))}
          </div>
          <div className="among-sadhana__ways">
            <StepButton dir={-1} label="Previous" onClick={() => go(-1)} disabled={at === 0} />
            <span className="among-sadhana__at t-meta">{at + 1} / {steps.length}</span>
            <StepButton dir={1} label="Next" onClick={() => go(1)} disabled={at === steps.length - 1} />
          </div>
        </div>
      </div>
    </section>
  );
}
