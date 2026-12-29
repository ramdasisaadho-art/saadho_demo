import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { DawnButtons } from './DawnButtons.jsx';
import { DawnRound } from './DawnRound.jsx';
import { photoOf } from './photos.js';
import './dawn-prayer.css';

const HANDS = photoOf('gurudev-folded-hands', '46% 40%');

/** Full light: the prayer, and the page's last button. */
export function DawnPrayer({ heading, text, button, onGift, buttonRef }) {
  return (
    <Section id="dawn-prayer" className="dawn-prayer">
      <DawnRound photo={HANDS} sizes="380px" className="dawn-prayer__round" />
      <SectionHead id="dawn-prayer" align="center" title={heading} intro={text} className="dawn-prayer__head" />
      <DawnButtons buttons={[button]} onGift={onGift} buttonRef={buttonRef} />
    </Section>
  );
}
