import { BrightLight } from './BrightLight.jsx';
import { BrightWords } from './BrightWords.jsx';
import { PICTURES } from './pictures.js';
import './bright-within.css';

/** What giving does in the one who gives: he opens his arms, and under him stand the four gifts, each as one comes to it. */
export function BrightWithin({ dana }) {
  return (
    <section className="bright-within page-part" aria-labelledby="bright-within-title">
      <div className="container">
        <div className="bright-within__head">
          <BrightLight className="bright-within__light" picture={PICTURES.within} from="right" />
          <BrightWords beside className="bright-within__words">
            <p className="bright-eyebrow t-label">{dana.eyebrow}</p>
            <h2 className="bright-title t-title" id="bright-within-title">{dana.heading}</h2>
            <p className="bright-text t-lede">{dana.intro}</p>
          </BrightWords>
        </div>
        <ul className="bright-within__four">
          {dana.items.map(({ title, hindi, text }, i) => (
            <BrightWords as="li" key={title} className={`bright-within__one bright-within__one--${i + 1}`}>
              <h3 className="t-heading">{title}</h3>
              <p className="bright-within__hindi t-body-s" lang="hi">{hindi}</p>
              <p className="bright-text t-body">{text}</p>
            </BrightWords>
          ))}
        </ul>
      </div>
    </section>
  );
}
