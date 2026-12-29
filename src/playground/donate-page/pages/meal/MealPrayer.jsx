import { useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section.css';
import { PICTURES } from '../warm/pictures.js';
import { useReached } from '../warm/useReached.js';
import { WarmButtons } from '../warm/WarmButtons.jsx';
import { WarmPicture } from '../warm/WarmPicture.jsx';
import './meal-prayer.css';

const KEY = 'prayer';

/**
 * The prayer, the second and last picture that wakes: pale on the page's own paper until one has come to it, and then colour goes out of the folded hands. Under
 * it the last button. words: words.prayer;  warmth: the page's;  buttonRef: to the button (the phone's bar goes while it is in sight)
 */
export function MealPrayer({ words, warmth, onGift, buttonRef }) {
  const scene = useRef(null);
  const picture = useRef(null);

  useReached(scene, () => {
    for (const [name, how] of Object.entries(PICTURES[KEY].goes)) warmth.of(KEY).go(name, prefersReducedMotion() ? {} : how);
    picture.current?.wake();
  });

  return (
    <section id="prayer" className="program-section meal-prayer" aria-labelledby={headingId('prayer')}>
      <div className="meal-prayer__scene" ref={scene}>
        <WarmPicture ref={picture} show={KEY} warmth={warmth} mist={0} onPaper />
      </div>
      <div className="container meal-prayer__in">
        <h2 className="t-title" id={headingId('prayer')}>{words.heading}</h2>
        <p className="meal-prayer__text t-body">{words.text}</p>
        <div ref={buttonRef}><WarmButtons buttons={[words.button]} onGift={onGift} /></div>
      </div>
    </section>
  );
}
