import { useState } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Photo } from '#components/Photo.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { meanings } from './pictures.js';
import './wash-power.css';

/** Keep the last scene when its line closes, so the page never goes blank between two thoughts. */
export function WashPower({ dana }) {
  const [scene, setScene] = useState(0);
  return (
    <section className="wash-power" data-nav="dark" aria-labelledby="wash-power-title">
      <div className="wash-power__still">
        {meanings.map((photo, i) => (
          <div className="wash-power__print" aria-hidden={i !== scene} key={photo.name}>
            <Photo photo={photo} sizes="(max-width: 800px) 100vw, 65vw" />
          </div>
        ))}
      </div>
      <div className="container">
        <div className="wash-power__panel" ref={arrives}>
          <SectionHead id="wash-power" className="wash-power__head" eyebrow={dana.eyebrow} title={dana.heading} intro={dana.intro} />
          {dana.items.map(({ title, hindi, text }, i) => (
            <details
              className="wash-power__meaning" name="wash-power" key={title} open={i === 0}
              onToggle={(e) => {
                if (e.currentTarget.open) setScene(i);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') e.currentTarget.open = false;
              }}
            >
              <summary className="wash-power__row">
                <span className="wash-power__hindi t-body t-hindi" lang="hi">{hindi}</span>
                <span className="t-highlight">{title}</span>
                <PenIcon name="down" className="wash-power__arrow" />
              </summary>
              <p className="wash-power__text t-body">{text}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
