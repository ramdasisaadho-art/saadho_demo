import { Button } from '../../Button.jsx';
import { SectionPanel } from './SectionPanel.jsx';
import './donate.css';

/**
 * Donate: the tint pill. With pages, it opens its own panel like the section links, and
 * as it does, the pill fills with clay from the top, in step with the sheet (donate.css).
 * donate: a NavSection (navContent.js); menus: useNavMenus().
 */
export function DonateMenu({ donate, menus }) {
  const hasPanel = donate.items.length > 0;
  const open = menus.openKey === donate.key;
  const label = donate.label;
  return (
    <div {...(hasPanel ? menus.itemProps(donate.key, { className: 'nav__item--donate' }) : { className: 'nav__item nav__item--donate' })}>
      <Button variant="tint" size="sm" href={donate.href} className="nav__donate">
        {label}
        {/* Clay fill, poured from the top with the sheet (donate.css) */}
        <span className="nav__fill" aria-hidden="true">
          <span>{label}</span>
        </span>
      </Button>
      {hasPanel && <SectionPanel section={donate} open={open} onNavigate={menus.close} />}
    </div>
  );
}
