import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrightLight } from './BrightLight.jsx';
import { BrightWords } from './BrightWords.jsx';
import { PICTURES } from './pictures.js';
import './bright-streams.css';

/** The two streams, side by side and not at one height: the teachings, in a garden full of light, and the ashram with its way to give. */
export function BrightStreams({ words, onGift }) {
  const { eyebrow, heading, intro, groups } = words.streams;
  const [give] = words.hero.slides.find(({ key }) => key === 'ashram').buttons;
  return (
    <section className="bright-streams bright-part page-part" aria-labelledby="bright-streams-title">
      <div className="container bright-streams__two">
        <div>
          <BrightWords className="bright-streams__head">
            <p className="bright-eyebrow t-label">{eyebrow}</p>
            <h2 className="bright-title t-title" id="bright-streams-title">{heading}</h2>
            <p className="bright-text t-lede">{intro}</p>
          </BrightWords>
          <Stream group={groups[0]} picture={PICTURES.teachings} name="teachings" />
        </div>
        <Stream group={groups[1]} picture={PICTURES.ashram} name="ashram" from="right">
          <div className="bright-acts">
            <Button iconAfter={<ArrowIcon />} onClick={() => onGift(give)}>{give.label}</Button>
          </div>
        </Stream>
      </div>
    </section>
  );
}

function Stream({ group, picture, name, from, children }) {
  return (
    <div className={`bright-stream bright-stream--${name}`}>
      <BrightLight className="bright-stream__light" picture={picture} from={from} />
      <BrightWords className="bright-stream__words">
        <h3 className="bright-stream__title t-title-s">{group.title}</h3>
        {group.items.map(({ title, text }) => (
          <div key={title} className="bright-stream__item">
            <h4 className="t-heading">{title}</h4>
            <p className="bright-text t-body">{text}</p>
          </div>
        ))}
        {children}
      </BrightWords>
    </div>
  );
}
