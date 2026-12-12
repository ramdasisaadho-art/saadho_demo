import { Button } from '../../Button.jsx';
import { SectionPanel } from './SectionPanel.jsx';
import './donate.css';

/**
 * Donate: the tint pill. With pages, it opens its own panel like the section links: clay
 * pours into the pill from the top, behind the logo's wave, in step with the sheet
 * (donate.css); opened from closed, its sheet spreads from the pill as a ripple (navbar.css).
 * donate: a NavSection (navContent.js); menus: useNavMenus();
 * pillRef: on the pill, so the header can centre the ripple on it.
 */
export function DonateMenu({ donate, menus, pillRef }) {
  const hasPanel = donate.items.length > 0;
  const open = menus.openKey === donate.key;
  const label = donate.label;
  return (
    <div {...(hasPanel ? menus.itemProps(donate.key, { className: 'nav__item--donate' }) : { className: 'nav__item nav__item--donate' })}>
      <Button variant="tint" size="sm" href={donate.href} className="nav__donate" ref={pillRef}>
        {label}
        {/* The clay pour: a clay layer carrying its own cream word (donate.css) */}
        <span className="nav__fill" aria-hidden="true">
          <span>
            <span>{label}</span>
          </span>
        </span>
      </Button>
      {hasPanel && <SectionPanel section={donate} open={open} onNavigate={menus.close} />}
    </div>
  );
}
