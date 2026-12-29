import { Button } from '#components/Button.jsx';
import { THANKS } from '../photos.js';
import { giftLine } from './giftLine.js';
import { StillPhoto } from './StillPhoto.jsx';
import './give-thanks.css';

/** Which stands where: the largest first. While Winter Seva runs, that is the child's smile. */
const ORDER = ['winter', 'general', 'annadanam', 'ashram'];

/**
 * The thanks: all photographs of the first screen together, from edge to edge, and the words among them as one more.
 * given: useGift's summary;  places: a ref that is given the frames, by cause, and the title
 */
export function GiveThanks({ id, words, given, causes, places, onAgain }) {
  const keys = ORDER.filter((key) => causes.some((cause) => cause.key === key));
  return (
    <div className="give-thanks" data-count={keys.length}>
      {keys.map((key, i) => (
        <StillPhoto key={key} ref={(el) => void (places.current[key] = el)} photo={THANKS[key]} className={`give-thanks__photo give-thanks__photo--${'abcd'[keys.length === 3 ? [0, 2, 1][i] : [0, 3, 1, 2][i]]}`} />
      ))}
      <div className="give-thanks__words">
        <h2 ref={(el) => void (places.current.title = el)} className="give-thanks__title t-title-s" id={id} tabIndex={-1}>{words.done.title}</h2>
        <p className="give-thanks__text t-body">{given.monthly ? words.done.monthly : words.done.text}</p>
        <p className="give-thanks__given t-statement-s">{giftLine(given, words)}</p>
        <Button variant="text" onClick={onAgain}>{words.done.again}</Button>
      </div>
    </div>
  );
}
