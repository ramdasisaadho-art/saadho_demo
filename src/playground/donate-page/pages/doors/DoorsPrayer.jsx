import { arrives } from '#components/arrive/arrives.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { Door } from './DoorPhoto.jsx';
import { GiftButton } from './GiftButton.jsx';
import { PRAYER_PHOTO } from './photos.js';
import './doors-prayer.css';

const ID = 'doors-prayer';

/** The page's last words, and its last button. */
export function DoorsPrayer({ heading, text, button, onGift, buttonRef }) {
  return (
    <Section id={ID} column={false} className="doors-prayer">
      <div className="doors-columns">
        <div ref={arrives}>
          <Door photo={PRAYER_PHOTO} className="doors-prayer__door" sizes="(width < 860px) 100vw, 700px" />
        </div>
        <div className="doors-prayer__words">
          <SectionHead id={ID} title={heading} intro={text} className="doors-prayer__head" />
          <GiftButton button={button} onGift={onGift} ref={buttonRef} />
        </div>
      </div>
    </Section>
  );
}
