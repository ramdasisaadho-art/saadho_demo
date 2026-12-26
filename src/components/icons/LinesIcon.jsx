import { cx } from '#lib/cx.js';
import './lines-icon.css';

/** Words folded away: three strokes of the brush, the last one short. Near it they unfold; opened, the outer
    two cross. The control around it says when (lines-icon.css). */
export const LinesIcon = ({ className }) => (
  <svg className={cx('lines-icon', className)} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
    <path className="l-first" d="M2.3 5C2.3 4.2 2.9 3.8 3.9 3.7 8.2 3.3 12.6 3.3 16.7 3.6 17.9 3.7 17.9 5.3 16.7 5.5 12.5 5.9 8.2 5.7 4 6.1 2.9 6.2 2.3 5.8 2.3 5Z" />
    <path className="l-middle" d="M2.4 10.1C2.4 9.3 3 8.9 4 8.8 8.1 8.5 12.3 8.4 16.4 8.8 17.6 8.9 17.6 10.5 16.4 10.7 12.3 11.1 8.2 10.9 4.1 11.2 3 11.3 2.4 10.9 2.4 10.1Z" />
    <path className="l-last" d="M2.3 15.2C2.3 14.4 2.9 14 3.9 13.9 8.2 13.5 12.5 13.6 16.6 13.8 17.8 13.9 17.8 15.5 16.6 15.7 12.4 16.1 8.2 15.9 4 16.3 2.9 16.4 2.3 16 2.3 15.2Z" />
  </svg>
);
