import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import './talk-tool.css';

/** Something to do with a talk, beside its day: a sign and a word. icon: one of PenIcon's; the rest is the button's. */
export const TalkTool = ({ icon, className, children, ...button }) => (
  <button type="button" {...button} className={cx('talk-tool', className)}>
    <PenIcon name={icon} />
    {children}
  </button>
);
