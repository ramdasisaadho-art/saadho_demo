import { cx } from '#lib/cx.js';
import './beside-facts.css';

/** When and where a role is. At home it is the place's own words, "Online, from anywhere"; else the town: that it is the ashram's stands over it. */
export const BesideFacts = ({ role: { time, where, place }, className }) => (
  <p className={cx('seva-beside-facts t-meta', className)}>
    {time}{'\u00a0'}· {where === 'home' ? place : place.split(',')[0]}
  </p>
);

/** Whether a role has a stipend or is offered freely; nothing where that isn't known. words: the roles' `card` */
export const BesideTag = ({ role: { stipend }, words, className }) =>
  stipend === undefined ? null : (
    <span className={cx('seva-beside-tag t-body-s', stipend && 'seva-beside-tag--stipend', className)}>{stipend ? words.stipend : words.free}</span>
  );
