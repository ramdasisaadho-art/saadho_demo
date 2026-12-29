import { arrives } from '#components/arrive/arrives.js';
import { Button } from '#components/Button.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { SealedLetter } from './SealedLetter.jsx';
import './fold-prayer.css';

/** The page's end: the letter as it will lie once one has given, and the pause before. words: `prayer`;  buttonRef: the page's last button */
export function FoldPrayer({ words: { heading, text, button }, onGift, buttonRef }) {
  return (
    <Section id="fold-prayer">
      <div className="fold-prayer" ref={arrives}>
        <SealedLetter className="fold-prayer__letter" />
        <SectionHead id="fold-prayer" align="center" title={heading} intro={text.replace('well-being', 'well\u2011being')} className="fold-prayer__head" />
        <Button ref={buttonRef} onClick={(e) => onGift(button, e)} aria-haspopup="dialog">{button.label}</Button>
      </div>
    </Section>
  );
}
