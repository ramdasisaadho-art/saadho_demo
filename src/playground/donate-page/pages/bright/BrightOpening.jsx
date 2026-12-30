import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrightLight } from './BrightLight.jsx';
import { BrightWords } from './BrightWords.jsx';
import { PICTURES } from './pictures.js';
import './bright-opening.css';

/** The first screen: the page's name on the paper, and beside it Gurudev, the morning sun in the trees behind. */
export function BrightOpening({ words, onGift, buttonRef }) {
  // "Dāna: A Sacred Offering", on two lines
  const [name, line] = words.form.heading.split(': ');
  const { button } = words.prayer;
  return (
    <section className="bright-opening page-part" aria-labelledby="bright-name">
      <BrightLight className="bright-opening__light" picture={PICTURES.opening} first />
      <div className="container bright-opening__stand">
        <h1 className="bright-opening__name t-display" id="bright-name">
          {name}
          <span className="visually-hidden">: </span>
          <span className="bright-opening__line t-title">{line}</span>
        </h1>
        <BrightWords beside className="bright-opening__words">
          <p className="t-body">{words.dana.quote.text}</p>
          <Button ref={buttonRef} iconAfter={<ArrowIcon />} onClick={() => onGift(button)}>{button.label}</Button>
          <p className="bright-opening__note t-meta">{words.hero.note}</p>
        </BrightWords>
      </div>
    </section>
  );
}
