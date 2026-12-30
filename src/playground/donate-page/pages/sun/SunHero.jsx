import { Button } from '#components/Button.jsx';
import { ArrowIcon, InkLine } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { rupees } from '../../given/giving.js';
import './sun-hero.css';

/**
 * The first screen: beside the sun the page's own title, a few amounts and one button, so that one sees at once that this is where one gives; and along
 * the sun's other side the names of what one can give to. A name that is pressed brings its line and its button, in the place of the first one (on a
 * phone they open under the name), and its photograph into the sun.
 * offer: the button that belongs to no single one of them;  gift: useGift's, for the amounts;  roomRef: the room its words leave for the sun, where it stands between them
 */
export function SunHero({ id, words, offer, gift, chosen, roomRef, onChoose }) {
  return (
    <section className="sun-hero" aria-labelledby={id} data-chosen={chosen || undefined}>
      <header className="sun-hero__head">
        <h1 className="sun-hero__title t-display" id={id}>{words.title}</h1>
        <p className="sun-hero__second t-title-s">{words.second}</p>
      </header>
      <div className="sun-hero__offer">
        <ul className="sun-hero__amounts" role="list">
          {gift.amounts.map((amount) => (
            <li key={amount}>
              <button type="button" className="sun-hero__amount t-highlight" aria-pressed={amount === gift.picked} onClick={() => gift.pick(amount)}>
                {rupees(amount)}
                <InkLine className="sun-hero__line" />
              </button>
            </li>
          ))}
        </ul>
        <Button iconAfter={<ArrowIcon />}>{offer.label}</Button>
        <p className="sun-hero__note t-meta">{words.note}</p>
      </div>
      <span ref={roomRef} className="sun-hero__room" />
      <ul className="sun-hero__gifts" role="list" aria-label={words.label} style={{ '--n': words.slides.length }}>
        {words.slides.map(({ key, title, line, buttons: [give, more] }, i) => (
          <li key={key} className="sun-gift" style={{ '--i': i }} data-on={key === chosen || undefined}>
            <button type="button" className="sun-gift__name t-statement-s" aria-expanded={key === chosen} aria-controls={`${id}-${key}`} onClick={() => onChoose(key)}>
              <Ornament name="dot" className="sun-gift__dot" />
              <span>{title}</span>
              <PenIcon name="down" className="sun-gift__sign" />
            </button>
            <div className="sun-gift__fold" id={`${id}-${key}`}>
              <div className="sun-gift__words">
                <p className="t-body">{line}</p>
                <div className="sun-gift__ways">
                  <Button iconAfter={<ArrowIcon />}>{give.label}</Button>
                  {more && <Button variant="text" href={more.to}>{more.label}</Button>}
                </div>
                <p className="sun-hero__note sun-gift__note t-meta">{words.note}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
