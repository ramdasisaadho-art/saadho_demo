import { arrives } from '#components/arrive/arrives.js';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { SectionIntro, headingId } from '#sections/parts/SectionHead.jsx';
import { useOneOf } from './useOneOf.js';
import './focus-gifts.css';

/**
 * What giving does in the one who gives, on the paper: four words in Hindi with their names, and under them the text of one, the one that is chosen. As with the
 * photograph, what is chosen is clear, and the others step back. dana: words.dana
 */
export function FocusGifts({ dana }) {
  const { items, intro } = dana;
  const { list, tab, panel } = useOneOf(items.map((_, i) => i));
  return (
    <section className="focus-gifts" aria-labelledby={headingId('focus-dana')}>
      <div className="container">
        <div ref={arrives}>
          <SectionIntro className="focus-gifts__intro" intro={intro} />
        </div>
        <div className="focus-gifts__words" aria-labelledby={headingId('focus-dana')} {...list}>
          {items.map(({ title, hindi }, i) => (
            <button key={title} className="focus-gifts__word" {...tab(i)}>
              <span className="focus-gifts__hindi" lang="hi">
                {hindi}
                <BrushLine />
              </span>
              <span className="focus-gifts__name t-statement-s">{title}</span>
            </button>
          ))}
        </div>
        <div className="focus-gifts__texts">
          {items.map(({ title, text }, i) => (
            <p key={title} className="focus-gifts__text t-lede" {...panel(i)}>{text}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
