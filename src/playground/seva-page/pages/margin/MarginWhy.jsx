import { MarginPart } from './MarginPart.jsx';
import { StartsLarge } from './StartsLarge.jsx';
import './margin-why.css';

/** Why seva: the text begins with a large letter, and its last sentence, the river, stands by itself. words: `why` */
export function MarginWhy({ words: { heading, text } }) {
  const at = text.lastIndexOf('. ') + 1;
  return (
    <MarginPart id="why" heading={heading} className="seva-margin-why">
      <StartsLarge text={text.slice(0, at)} />
      <p className="seva-margin-why__river t-title-s">{text.slice(at + 1)}</p>
    </MarginPart>
  );
}
