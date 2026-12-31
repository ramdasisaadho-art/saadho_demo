import { PenIcon } from '#components/icons/PenIcon.jsx';
import { prefersReducedMotion } from '#lib/motion.js';
import './wash-more.css';

/** A native disclosure. Escape closes it from anywhere inside and returns to the heading. */
export function WashMore({ label, children, photo }) {
  function keys(e) {
    if (e.key !== 'Escape' || !e.currentTarget.open) return;
    e.currentTarget.open = false;
    e.currentTarget.querySelector('summary').focus();
  }
  function reveal(event) {
    const panel = event.currentTarget;
    if (!panel.open) return;
    const inside = panel.lastElementChild;
    if (inside.getBoundingClientRect().bottom > document.documentElement.clientHeight) {
      inside.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
    }
  }

  return (
    <details className={photo ? 'wash-more' : 'wash-more wash-more--inline'} onKeyDown={keys} onToggle={reveal}>
      <summary className={photo ? 'wash-more__photo t-heading' : 'wash-more__summary t-meta t-strong'}>
        {photo}
        <span className="wash-more__title">{label}<PenIcon name="down" className="wash-more__arrow" /></span>
      </summary>
      <div className="wash-more__inside">{children}</div>
    </details>
  );
}
