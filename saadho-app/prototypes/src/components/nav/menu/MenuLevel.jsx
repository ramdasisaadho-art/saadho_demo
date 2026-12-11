import { ChevronLeft } from 'lucide-react';
import { cx } from '../../../lib/cx.js';
import './menu.css';

/**
 * One level of the phone menu below the six sections (a section's pages, Sign in, or
 * your Sadhana Space): its name as a small label, tap to go back, above its contents,
 * all centred. Levels share one place on the page and cross-fade (menu.css).
 *
 * id:     menu-<key>; the button that opens it points here (aria-controls)
 * shown:  the level on show (the others are inert)
 * plain:  no photo, so the group sits in the middle of the page
 * media:  laid edge to edge along the bottom (the section's photo)
 * Lines rise in one after another (.menu__rise with --i): the label is 0, so the
 * contents count on from 1.
 */
export function MenuLevel({ id, title, shown, plain = false, onBack, media, children }) {
  return (
    <div id={id} className={cx('menu__level', 'menu__pages', plain && 'menu__pages--plain', shown && 'is-shown')} inert={!shown}>
      <div className="menu__group">
        <button className="menu__back t-label menu__rise" onClick={onBack} style={{ '--i': 0 }}>
          <ChevronLeft aria-hidden="true" />
          {title}
        </button>
        {children}
      </div>
      {media}
    </div>
  );
}
