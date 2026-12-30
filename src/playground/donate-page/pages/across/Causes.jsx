import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Facts } from '../../given/Facts.jsx';
import { Part, PartName } from './Part.jsx';
import './causes.css';

/* The words are drafts: each is out of what its part says (warmth, prasad, home, flow), but "Voice" */
const WARMTH = { word: 'Warmth', photo: 'seva-winter-drive', crop: { right: '50% 0%', left: '50% 0%', zoom: 1.13, narrow: '66% 30%' } };
const PRASAD = { word: 'Prasad', photo: 'seva-serving', crop: { right: '55% 40%', left: '46% 40%', narrow: '58% 60%' } };
const VOICE = { word: 'Voice', photo: 'garden-satsang', crop: { right: '50% 40%', left: '90% 40%', narrow: '62% 50%' } };
const HOME = { word: 'Home', photo: 'ashram-hall', crop: { right: '60% 70%', left: '60% 70%', narrow: '66% 60%' } };
const FLOW = { word: 'Flow', photo: 'seva-walk-by-night', crop: { right: '50% 44%', left: '50% 44%', narrow: '56% 78%' } };

const Give = ({ button, onGift }) => <Button iconAfter={<ArrowIcon />} onClick={() => onGift(button)}>{button.label}</Button>;

export function Warmth({ winter, slide, side, onGift }) {
  const [give, more] = winter.buttons;
  return (
    <Part id="winter" side={side} crossing={WARMTH} high="wide">
      <PartName id="winter" label={winter.pill}>{winter.heading}</PartName>
      <p className="t-body">{winter.text}</p>
      <Facts className="across-causes__facts t-statement-s" facts={winter.facts} whole />
      <p className="across-causes__last t-meta">{slide.last}</p>
      <div className="across-part__buttons">
        <Give button={give} onGift={onGift} />
        <Button variant="text" href={more.to}>{more.label}</Button>
      </div>
    </Part>
  );
}

export function Prasad({ slide, text, side, onGift }) {
  return (
    <Part id="annadanam" side={side} crossing={PRASAD}>
      <PartName id="annadanam">{slide.title}</PartName>
      <p className="t-body">{text}</p>
      <div className="across-part__buttons"><Give button={slide.buttons[0]} onGift={onGift} /></div>
    </Part>
  );
}

/** One of the two streams: what it carries, thing by thing. */
function Stream({ items }) {
  return (
    <ul className="across-causes__items">
      {items.map(({ title, text }) => (
        <li key={title}>
          <h4 className="t-heading">{title}</h4>
          <p className="t-body-s">{text}</p>
        </li>
      ))}
    </ul>
  );
}

export function Voice({ group, side }) {
  return (
    <Part id="teachings" side={side} crossing={VOICE}>
      <PartName id="teachings" as="h3">{group.title}</PartName>
      <Stream items={group.items} />
    </Part>
  );
}

export function Home({ group, slide, side, onGift }) {
  return (
    <Part id="ashram" side={side} crossing={HOME}>
      <PartName id="ashram" as="h3">{group.title}</PartName>
      <p className="t-body">{slide.lineOr}</p>
      <Stream items={group.items} />
      <div className="across-part__buttons"><Give button={slide.buttons[0]} onGift={onGift} /></div>
    </Part>
  );
}

export function Flow({ nitya, side, onGift }) {
  return (
    <Part id="monthly" side={side} crossing={FLOW} high>
      <PartName id="monthly" label={nitya.eyebrow}>{nitya.heading}</PartName>
      <p className="t-body">{nitya.text}</p>
      <div className="across-part__buttons"><Give button={nitya.button} onGift={onGift} /></div>
    </Part>
  );
}
