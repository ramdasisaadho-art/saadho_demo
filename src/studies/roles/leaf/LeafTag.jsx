import { cx } from '#lib/cx.js';
import './leaf-tag.css';

/** Whether a role comes with a stipend or is offered freely; nothing where that isn't known. words: the roles' `card` */
export function LeafTag({ stipend, words, className }) {
  if (stipend === undefined) return null;
  return <span className={cx('roles-leaf-tag t-body-s', stipend && 'roles-leaf-tag--stipend', className)}>{stipend ? words.stipend : words.free}</span>;
}
