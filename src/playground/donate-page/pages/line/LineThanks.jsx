import { Button } from '#components/Button.jsx';
import './line-thanks.css';

/**
 * The thanks, where the line was, or on the sheet. It names what was given to and not how much: a face is seen with it.
 * given: useGift's `summary`;  words: words.form
 */
export function LineThanks({ id, given, words, onAgain, titleRef }) {
  return (
    <div className="line-thanks">
      <div>
        <h2 className="line-thanks__title t-heading" id={id} ref={titleRef} tabIndex={-1} data-rise>{words.done.title}</h2>
        <p className="line-thanks__text t-body-s" data-rise>{given.monthly ? words.done.monthly : words.done.text}</p>
      </div>
      <div className="line-thanks__end">
        <p className="line-thanks__cause t-statement-s" data-rise>{given.cause.name}</p>
        <Button variant="text" onClick={onAgain} data-rise>{words.done.again}</Button>
      </div>
    </div>
  );
}
