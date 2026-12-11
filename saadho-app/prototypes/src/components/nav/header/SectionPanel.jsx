import { ArrowRight } from 'lucide-react';
import { BloomPhoto } from '../../BloomPhoto.jsx';
import { ArrowList } from '../../ArrowList.jsx';
import './section-panel.css';

/**
 * Inside the unfolded sheet: the section's pages as one quiet list under the logo,
 * and its photo resting on the right, printed onto the paper (section-panel.css).
 * No title: the bright link right above already says where you are.
 * The photo opens in black and white and colour blooms from the face (BloomPhoto).
 *
 * Each item owns its panel (so Tab moves from a link into its pages); all panels sit
 * in the same place inside the sheet. Its height follows its contents (the sheet
 * measures it: useNavSheet), never below the photo's minimum.
 *
 * section: a NavSection (navContent.js); open: this panel is the one on show.
 */
export function SectionPanel({ section, open, onNavigate }) {
  const { items, footer, photo } = section;
  return (
    <div className="nav__panel" data-panel={section.key}>
      {photo && <BloomPhoto photo={photo} shown={open} className="nav__panel-media" fetchPriority="low" />}
      <div className="container nav__panel-inner">
        <ArrowList items={items} divided className="nav__panel-links" onNavigate={onNavigate} />
        {footer && (
          <a className="nav__panel-more" href={footer.href} onClick={onNavigate} style={{ '--i': items.length }}>
            {footer.hint}
            <span>
              {footer.label} <ArrowRight aria-hidden="true" />
            </span>
          </a>
        )}
      </div>
    </div>
  );
}
