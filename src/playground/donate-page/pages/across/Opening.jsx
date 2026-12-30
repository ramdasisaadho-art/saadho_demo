import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Quote } from '#components/Quote.jsx';
import { Crossing } from './Crossing.jsx';
import './part.css';
import './opening.css';

const PACKET = { photo: 'winter-packet', crop: { right: '30% 30%' , narrow: '36% 20%' } };

/** The first screen: the page's name goes over into the photograph as it opens. words.form.heading is "Dāna: A Sacred Offering": the name, and what it is. */
export function Opening({ words, onGift, buttonRef }) {
  const [word, rest] = words.form.heading.split(': ');
  const { button } = words.prayer;
  const { quote } = words.dana;
  return (
    <header className="across-ground across-part across-opening" data-side="right">
      <Crossing side="right" {...PACKET} word={word} as="h1" eager />
      <p className="across-opening__rest t-title">{rest}</p>
      <Quote className="across-opening__quote" quote={quote.text} name={quote.name} size="m" marks />
      <div className="across-opening__give">
        <span ref={buttonRef}>
          <Button iconAfter={<ArrowIcon />} onClick={() => onGift(button)}>{button.label}</Button>
        </span>
        <p className="across-opening__note t-meta">{words.hero.note}</p>
      </div>
    </header>
  );
}
