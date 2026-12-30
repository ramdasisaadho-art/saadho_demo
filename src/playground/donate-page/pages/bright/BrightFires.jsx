import { useRef } from 'react';
import { Emblem } from '#components/icons/Emblem.jsx';
import { useArrival } from '#lib/hooks.js';
import { BrightLight } from './BrightLight.jsx';
import { BrightWords } from './BrightWords.jsx';
import { PICTURES } from './pictures.js';
import './bright-fires.css';

/** The five fires: the one they all reach into, and the five drawn beside it, one after another. */
export function BrightFires({ fires }) {
  const list = useRef(null);
  const { arrived } = useArrival(list, 0.2);
  return (
    <section className="bright-fires bright-part page-part" aria-labelledby="bright-fires-title">
      <div className="container bright-fires__two">
        <BrightLight className="bright-fires__light" picture={PICTURES.fires} from="right" />
        <div>
          <BrightWords beside>
            <h2 className="bright-title t-title" id="bright-fires-title">{fires.heading}</h2>
            <p className="bright-text t-body">{fires.text}</p>
          </BrightWords>
          <ul ref={list} className="bright-fires__five">
            {fires.five.map(({ name, emblem }, i) => (
              <li key={name} style={{ '--delay': `${i * 140}ms` }}>
                <Emblem name={emblem} drawn={arrived} className="bright-fires__emblem" />
                <span className="t-statement-s">{name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
