import { Avatar } from '#components/Avatar.jsx';
import { cx } from '#lib/cx.js';
import './pair-pill.css';
import './nav-circle.css';

/**
 * The round sign at the header's right end: the quiet brush figure, the same for everyone. It is you, once signed in
 * (AccountMenu); and on a phone, beside what a page has put in the header's line, the way to sign in (SignInMenu).
 * open: its card is open. Everything else is the Avatar's.
 */
export const NavCircle = ({ className, ...props }) => <Avatar pressable className={cx('nav__pair-pill nav__circle', className)} {...props} />;
