import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import './talk-tool.css';

/** Something to do with a talk, beside its day: a sign and a word. icon: one of PenIcon's; bare: the sign alone
    (give it an aria-label); "narrow": only on a narrow phone; the rest is the button's. */
export const TalkTool = ({ icon, bare = false, className, children, ...button }) => (
  <button type="button" {...button} className={cx('talk-tool', bare === 'narrow' ? 'talk-tool--bare-narrow' : bare && 'talk-tool--bare', className)}>
    <PenIcon name={icon} />
    {bare === 'narrow' ? <span className="talk-tool__words">{children}</span> : children}
  </button>
);
