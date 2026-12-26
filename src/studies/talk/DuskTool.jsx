import { InkLine } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import './dusk-tool.css';

/** Something to press that is words alone, with a sign before them if it has one: the brush draws its line under it as one
    comes near. The rest is the button's. */
export const DuskTool = ({ icon, className, children, ...button }) => (
  <button type="button" {...button} className={cx('dusk-tool t-body-s', className)}>
    {icon}
    <span className="dusk-tool__words">
      {children}
      <InkLine />
    </span>
  </button>
);
