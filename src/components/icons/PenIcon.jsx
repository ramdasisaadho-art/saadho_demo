import { cx } from '#lib/cx.js';
import { Icon } from './Icon.jsx';

/** The small sign of a tool: search, close, save … (iconSet.js). Its size is the parent's to set (--pen, 20px without). */
export const PenIcon = ({ name, className }) => <Icon name={name} className={cx('pen-icon', className)} />;

/** Play, on a film. The parent gives its width. */
export const PlayIcon = () => <Icon name="play" className="play-icon" />;

/** On or off, in a button that says which it is: role="switch", aria-checked. */
export const SwitchIcon = () => <Icon name="switch" className="icon-switch" />;
