import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { ClosingMark } from '#sections/Closing/ClosingMark.jsx';
import './beside-prayer.css';

/** The page's last words, under a small flame, and its last button: buttonRef. */
export function BesidePrayer({ prayer, buttonRef, onGift }) {
  return (
    <section className="beside-prayer" aria-labelledby="beside-prayer-title">
      <div className="container beside-prayer__in">
        <ClosingMark mark="flame" className="beside-prayer__flame" />
        <h2 className="beside-prayer__title t-display" id="beside-prayer-title">{prayer.heading}</h2>
        <p className="beside-prayer__text t-highlight-l">{prayer.text}</p>
        <Button ref={buttonRef} iconAfter={<ArrowIcon />} onClick={onGift}>{prayer.button.label}</Button>
      </div>
    </section>
  );
}
