import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Facts } from '../../given/Facts.jsx';
import { BrightLight } from './BrightLight.jsx';
import { BrightWords } from './BrightWords.jsx';
import { PICTURES } from './pictures.js';
import './bright-winter.css';

/** Winter Seva, only while it runs: a girl looks up at the one who brings her a bag of woollens. */
export function BrightWinter({ winter, onGift }) {
  const [give, more] = winter.buttons;
  return (
    <section className="bright-winter bright-part page-part" aria-labelledby="bright-winter-title">
      <div className="container bright-winter__two">
        <BrightLight className="bright-winter__light" picture={PICTURES.winter} from="right" />
        <BrightWords beside>
          <p className="bright-eyebrow t-label">{winter.pill}</p>
          <h2 className="bright-title t-title" id="bright-winter-title">{winter.heading}</h2>
          <p className="bright-text t-body">{winter.text}</p>
          <Facts whole facts={winter.facts} className="bright-winter__facts t-statement-s" />
          <div className="bright-acts">
            <Button iconAfter={<ArrowIcon />} onClick={() => onGift(give)}>{give.label}</Button>
            <Button variant="text" href={more.to}>{more.label}</Button>
          </div>
        </BrightWords>
      </div>
    </section>
  );
}
