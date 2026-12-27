import { cx } from '#lib/cx.js';
import { IN_STUDY, NOT_PICKED, ON_SITE } from '../../playground/tools/piece.js';
import './standing.css';

/** How a version stands, for somebody who only wants to know whether it is on the site. */
const SAYS = { [NOT_PICKED]: 'Not chosen', [IN_STUDY]: 'Not on the site' };

/** Whether it stands other than most do: only that is said on a small picture. */
export const isTold = ({ status }) => Boolean(status) && status !== IN_STUDY;

export const Standing = ({ standing: { status = IN_STUDY } }) => <span className={cx('standing', status === ON_SITE && 'standing--site', 't-meta')}>{SAYS[status] ?? status}</span>;
