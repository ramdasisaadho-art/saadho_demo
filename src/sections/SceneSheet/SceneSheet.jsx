import { useState } from 'react';
import { Photo } from '#components/Photo.jsx';
import { StepButton } from '#components/StepButton.jsx';
import { coverSizes } from '#lib/coverSizes.js';
import { cx } from '#lib/cx.js';
import { island } from '#lib/island.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import './scene-sheet.css';

/**
 * A photograph from edge to edge, and on its foot a sheet of paper that says one thing at a time. The photograph goes on a little with each.
 * steps: what it says, a string each;  photo: with its position, and positionNarrow for a phone;  earlier, later: what the ways back and on are called
 */
export function SceneSheet({ id, eyebrow, title, steps, photo, earlier, later }) {
  const [at, setAt] = useState(0);
  const go = (dir) => setAt((now) => Math.min(Math.max(now + dir, 0), steps.length - 1));
  return (
    <section className="scene-sheet" id={id} aria-labelledby={headingId(id)}>
      <div className="scene-sheet__scene" style={{ '--gone': at / Math.max(steps.length - 1, 1), '--pos': photo.position, '--pos-narrow': photo.positionNarrow }}>
        <Photo className="scene-sheet__photo" photo={{ ...photo, position: 'var(--frame)' }} sizes={coverSizes(photo, '112vw', '74vh')} />
      </div>
      <div className="container">
        <div className="scene-sheet__sheet">
          <p className="scene-sheet__eyebrow t-label">{eyebrow}</p>
          <h2 className="t-title" id={headingId(id)}>{title}</h2>
          <div className="scene-sheet__steps" aria-live="polite">
            {steps.map((step, i) => (
              <p key={step} className={cx('scene-sheet__step t-statement-m', i === at && 'is-on')}>{step}</p>
            ))}
          </div>
          {steps.length > 1 && (
            <div className="scene-sheet__ways">
              <StepButton dir={-1} label={earlier} onClick={() => go(-1)} disabled={at === 0} />
              <span className="scene-sheet__at t-meta">{at + 1} / {steps.length}</span>
              <StepButton dir={1} label={later} onClick={() => go(1)} disabled={at === steps.length - 1} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default island(SceneSheet);
