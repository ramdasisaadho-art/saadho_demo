import { Emblem } from '#components/icons/Emblem.jsx';
import { GlowScene } from './GlowScene.jsx';
import { PICTURES } from './pictures.js';
import './glow-fires.css';

/** The five fires: out of the fire they all reach into, and then the five are lit, one from the other. */
export function GlowFires({ fires }) {
  return (
    <GlowScene
      id="glow-fires"
      className="glow-fires"
      side="right"
      picture={PICTURES.fires}
      after={(isLit) => (
        <ul className="glow-fires__five">
          {fires.five.map(({ name, emblem }, i) => (
            <li key={name} className={isLit ? 'glow-fires__one is-lit' : 'glow-fires__one'} style={{ '--delay': `${900 + i * 420}ms` }}>
              <Emblem name={emblem} drawn={isLit} className="glow-fires__emblem" />
              <span className="t-statement-s">{name}</span>
            </li>
          ))}
        </ul>
      )}
    >
      <h2 className="glow-scene__title t-title-s" id="glow-fires-title">{fires.heading}</h2>
      <p className="glow-scene__text t-body">{fires.text}</p>
    </GlowScene>
  );
}
