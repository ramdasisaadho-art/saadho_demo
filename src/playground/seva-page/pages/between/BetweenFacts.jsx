import { cx } from '#lib/cx.js';
import './between-facts.css';

/** When a role is, and where: "Ashram, Dharamshala"; from home it is the place's own words, "Online, from anywhere". where: the roles' words for each */
export const BetweenFacts = ({ role: { time, where: at, place }, where, className }) => (
  <p className={cx('seva-between-facts t-meta', className)}>
    {time}
    <br />
    {at === 'home' ? place : `${where[at]}, ${place.split(',')[0]}`}
  </p>
);

/** Whether a role has a stipend or is offered freely; nothing where that isn't known. words: the roles' `card` */
export const BetweenTag = ({ role: { stipend }, words, className }) =>
  stipend === undefined ? null : (
    <span className={cx('seva-between-tag t-body-s', stipend && 'seva-between-tag--stipend', className)}>{stipend ? words.stipend : words.free}</span>
  );
