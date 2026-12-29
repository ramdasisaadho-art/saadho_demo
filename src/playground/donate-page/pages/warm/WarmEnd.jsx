import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section.css';
import './warm-end.css';

/** The quiet end: the prayer, and the last button. words: words.prayer;  buttonRef: to that button (the phone's bar goes while it is in sight) */
export function WarmEnd({ words, onGift, buttonRef }) {
  return (
    <section id="prayer" className="program-section warm-end" aria-labelledby={headingId('prayer')}>
      <div className="container warm-end__in">
        <h2 className="t-title" id={headingId('prayer')}>{words.heading}</h2>
        <p className="warm-end__text t-body">{words.text}</p>
        <div className="warm-end__button" ref={buttonRef}>
          <Button onClick={(e) => onGift(words.button, e)} iconAfter={<ArrowIcon />}>{words.button.label}</Button>
        </div>
      </div>
    </section>
  );
}
