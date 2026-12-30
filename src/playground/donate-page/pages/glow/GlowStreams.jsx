import { useState } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import { GlowLight } from './GlowLight.jsx';
import { PICTURES } from './pictures.js';
import './glow-streams.css';

/** The two streams, side by side, each by its own lamp: the teachings, and the ashram with its way to give. */
export function GlowStreams({ words, onGift }) {
  const { eyebrow, heading, intro, groups } = words.streams;
  const [give] = words.hero.slides.find(({ key }) => key === 'ashram').buttons;
  return (
    <section className="glow-streams page-part" data-nav="dark" aria-labelledby="glow-streams-title">
      <div className="container glow-streams__head">
        <p className="glow-scene__eyebrow t-label">{eyebrow}</p>
        <h2 className="glow-scene__title t-title" id="glow-streams-title">{heading}</h2>
        <p className="glow-scene__text t-lede">{intro}</p>
      </div>
      <div className="glow-streams__two">
        <Stream group={groups[0]} picture={PICTURES.teachings} name="teachings" />
        <Stream group={groups[1]} picture={PICTURES.ashram} name="ashram">
          <Button iconAfter={<ArrowIcon />} onClick={() => onGift(give)}>{give.label}</Button>
        </Stream>
      </div>
    </section>
  );
}

function Stream({ group, picture, name, children }) {
  const [isLit, setLit] = useState(false);
  return (
    <div className={`glow-stream glow-stream--${name}`}>
      <GlowLight className="glow-stream__light" picture={picture} onLit={() => setLit(true)} />
      <div className={cx('glow-stream__words glow-words', isLit && 'is-lit')}>
        <h3 className="glow-stream__title t-title-s">{group.title}</h3>
        {group.items.map(({ title, text }) => (
          <div key={title} className="glow-stream__item">
            <h4 className="glow-stream__name t-heading">{title}</h4>
            <p className="glow-stream__text t-body">{text}</p>
          </div>
        ))}
        {children && <div className="glow-scene__acts">{children}</div>}
      </div>
    </div>
  );
}
