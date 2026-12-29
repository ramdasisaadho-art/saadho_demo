import { Button } from '#components/Button.jsx';
import { Sentence } from './Sentence.jsx';
import './sankalp-thanks.css';

/** The sentence, completed: its last words are written after what one has chosen, and the full stop lights as a small flame. Under it the thanks. */
export function SankalpThanks({ form, gift, titleRef, onAgain }) {
  const { cause, monthly, amount, months } = gift.summary;
  return (
    <div className="sankalp-thanks">
      <div data-rise>
        <Sentence className="sankalp-thanks__sentence" form={form} monthly={monthly} cause={cause} amount={amount} months={months} wish="written" />
      </div>
      <h2 className="sankalp-thanks__title t-heading" ref={titleRef} tabIndex={-1} data-rise>{form.done.title}</h2>
      <p className="sankalp-thanks__text t-body" data-rise>{monthly ? form.done.monthly : form.done.text}</p>
      <div className="sankalp-thanks__again" data-rise>
        <Button variant="text" onClick={onAgain}>{form.done.again}</Button>
      </div>
    </div>
  );
}
