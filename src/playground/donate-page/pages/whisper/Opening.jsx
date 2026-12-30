import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Quote } from '#components/Quote.jsx';
import { Ground } from './Ground.jsx';
import './opening.css';

const PACKET = { photo: 'winter-packet', crop: { right: '24% 40%', narrow: '30% 30%' } };

/** The first screen, one of the page's two large moments: its name goes over into the photograph. words.form.heading is "Dāna: A Sacred Offering": the name, and what it is. */
export function Opening({ words, onGift, buttonRef }) {
  const [word, rest] = words.form.heading.split(': ');
  const { button } = words.prayer;
  const { quote } = words.dana;
  return (
    <Ground id="dana" tag="header" side="right" as="h1" crossing={{ ...PACKET, word, eager: true }} className="whisper-opening">
      <div className="whisper-says whisper-opening__says">
        <p className="whisper-opening__rest t-title-s">{rest}</p>
        <Quote className="whisper-opening__quote" quote={quote.text} name={quote.name} size="s" marks />
        <div className="whisper-buttons">
          <span ref={buttonRef}>
            <Button iconAfter={<ArrowIcon />} onClick={() => onGift(button)}>{button.label}</Button>
          </span>
          <p className="whisper-opening__note t-meta">{words.hero.note}</p>
        </div>
      </div>
    </Ground>
  );
}
