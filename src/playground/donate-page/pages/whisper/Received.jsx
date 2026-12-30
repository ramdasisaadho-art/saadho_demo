import { useEffect, useMemo, useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { rupees } from '../../given/giving.js';
import { Broken, Ground } from './Ground.jsx';
import './received.css';

const EMBRACE = { photo: 'sangha-embrace', crop: { right: '50% 24%', narrow: '52% 30%' } };

/** The thank-you: its line stands on the paper, and the photograph's edge goes slowly over it, until the whole of it is in the embrace. */
export function Received({ form, gift }) {
  const { done } = form;
  const { cause, monthly, amount } = gift.summary;
  const place = useRef(null);
  const word = useMemo(() => <Broken text={done.title} after={[2, 4]} />, [done.title]);
  useEffect(() => place.current.focus({ preventScroll: true }), []);
  return (
    <section className="whisper-received" aria-labelledby="received-title" ref={place} tabIndex={-1}>
      <Ground id="received" tag="div" side="right" crossing={{ ...EMBRACE, word, eager: true }} className="whisper-received__ground" />
      <div className="container whisper-received__says">
        <p className="t-lede">{monthly ? done.monthly : done.text}</p>
        <p className="whisper-received__what t-statement-s">{[rupees(amount), cause.name, monthly && form.amount.monthly].filter(Boolean).join(' · ')}</p>
        <Button variant="text" onClick={gift.again}>{done.again}</Button>
      </div>
    </section>
  );
}
