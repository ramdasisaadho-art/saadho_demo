import { Button } from '#components/Button.jsx';
import { Emblem } from '#components/icons/Emblem.jsx';
import { givenLine } from './given.js';
import './dawn-thanks.css';

/** The thanks: a sun with the offering hand in it, and what was given. */
export function DawnThanks({ words, verse, gift, titleId }) {
  const { title, text, monthly, again } = words.done;
  return (
    <div className="dawn-room__step dawn-thanks">
      <div className="dawn-room__scroll no-bar" data-beside>
        <p className="dawn-room__verse dawn-room__rise" lang="sa">{verse}</p>
        <div className="dawn-thanks__sun dawn-room__rise" style={{ '--i': 1 }}><Emblem name="seva" className="dawn-thanks__sign" /></div>
        <div role="status">
          <h2 className="dawn-thanks__title dawn-room__rise t-title-s" id={titleId} style={{ '--i': 3 }}>{title}</h2>
          <p className="dawn-thanks__text dawn-room__rise t-body" style={{ '--i': 4 }}>{gift.summary.monthly ? monthly : text}</p>
          <p className="dawn-thanks__given dawn-room__rise t-statement-s" style={{ '--i': 5 }}>{givenLine(gift.summary, words)}</p>
        </div>
        <div className="dawn-room__rise" style={{ '--i': 6 }}><Button variant="tint" onClick={gift.again}>{again}</Button></div>
      </div>
    </div>
  );
}
