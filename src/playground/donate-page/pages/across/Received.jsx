import { useEffect, useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { rupees } from '../../given/giving.js';
import { Crossing } from './Crossing.jsx';
import './received.css';

/* Out of the title of the thanks (a draft, as the other single words) */
const RECEIVED = { word: 'Received', photo: 'sangha-embrace', crop: { right: '50% 24%', left: '50% 24%', narrow: '52% 30%' } };

/** The thank-you: the word stands on the paper, and the photograph's edge goes over it, letter by letter, until the whole of it is in the embrace. */
export function Received({ form, gift }) {
  const { done } = form;
  const { cause, monthly, amount } = gift.summary;
  const title = useRef(null);
  useEffect(() => title.current.focus({ preventScroll: true }), []);
  return (
    <section className="across-received" aria-labelledby="received-title">
      <div className="across-ground across-received__ground" data-side="right">
        <Crossing side="right" {...RECEIVED} eager />
      </div>
      <div className="container across-received__says">
        <h2 className="t-title" id="received-title" ref={title} tabIndex={-1}>{done.title}</h2>
        <p className="t-lede">{monthly ? done.monthly : done.text}</p>
        <p className="across-received__what t-statement-s">{[rupees(amount), cause.name, monthly && form.amount.monthly].filter(Boolean).join(' · ')}</p>
        <Button variant="text" onClick={gift.again}>{done.again}</Button>
      </div>
    </section>
  );
}
