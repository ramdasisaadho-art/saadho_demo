import { cx } from '#lib/cx.js';
import './role-tag.css';

/** Whether a role comes with a stipend or is offered freely; nothing where that isn't known. words: the roles' `card` */
export function RoleTag({ stipend, words, className }) {
  if (stipend === undefined) return null;
  return <span className={cx('seva-brush-tag t-body-s', stipend && 'seva-brush-tag--stipend', className)}>{stipend ? words.stipend : words.free}</span>;
}
