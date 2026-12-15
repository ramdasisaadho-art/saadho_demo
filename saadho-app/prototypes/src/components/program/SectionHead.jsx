import { cx } from '../../lib/cx.js';
import { Lines } from './Lines.jsx';
import './section-head.css';

/** The id of a section's heading, which its <section> names itself by. */
export const headingId = (sectionId) => `${sectionId}-title`;

/**
 * The head of a content section: a small label, the title and, optionally, the line that
 * opens the section. `id` is the section's id (Section.jsx), from which the title's id follows.
 *
 * align:     'start' | 'center'
 * introRole: the opening line's voice: 'lede' (the sans) or a felt serif line
 *            ('statement-xs' | 'statement-s'), where the text after it is also sans
 * intro:     a string, or a list of lines, each a string or { text, strong: true } (Lines)
 * Without `intro`, a design that sets the opening line apart draws it with SectionIntro.
 * mark:      what is drawn under the title, before the opening line: an ornament (a divider)
 *            or a small figure (a mantra's name glossed word by word); it spaces itself
 */
export function SectionIntro({ intro, role = 'lede', className }) {
  return (
    <p className={cx('section-head__intro', `t-${role}`, className)}>
      <Lines value={intro} />
    </p>
  );
}

export function SectionHead({ id, eyebrow, title, intro, align = 'start', introRole = 'lede', mark, className }) {
  return (
    <header className={cx('section-head', `section-head--${align}`, className)}>
      {eyebrow && <p className="section-head__eyebrow t-label">{eyebrow}</p>}
      <h2 className="section-head__title t-title" id={headingId(id)}>
        {title}
      </h2>
      {mark}
      {intro && <SectionIntro intro={intro} role={introRole} />}
    </header>
  );
}
