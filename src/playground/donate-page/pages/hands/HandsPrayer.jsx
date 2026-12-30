import { headingId } from '#sections/parts/SectionHead.jsx';
import { HandsButtons } from './HandsButtons.jsx';
import { HandsView } from './HandsView.jsx';
import { ELDER } from './photos.js';
import './hands-prayer.css';

/** The prayer: hands folded, and nothing moves. words: words.prayer;  buttonRef: to its button (the phone's bar goes while it is in sight) */
export function HandsPrayer({ words, onGift, buttonRef }) {
  return (
    <section id="prayer" className="hands-prayer" aria-labelledby={headingId('prayer')}>
      <HandsView className="hands-prayer__view" photo={ELDER} sizes="(min-width: 861px) 46vw, 120vw" />
      <div className="hands-prayer__says">
        <h2 className="t-title" id={headingId('prayer')}>{words.heading}</h2>
        <p className="hands-prayer__text t-lede">{words.text}</p>
        <HandsButtons ref={buttonRef} buttons={[words.button]} onGift={onGift} />
      </div>
    </section>
  );
}
