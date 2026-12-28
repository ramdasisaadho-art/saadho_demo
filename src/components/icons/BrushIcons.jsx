import { cx } from '#lib/cx.js';
import { BRUSH_ICONS } from './brushIcons.js';
import { Icon } from './Icon.jsx';
import { withIconDesign } from './iconDesign.jsx';
import './brush-icons.css';

/** A drawing of the logo's brush whose parts the places that use it move themselves (brushIcons.js): the You figure bows and soaks up ink. Decorative. */
function BrushIcon({ name, className, ...rest }) {
  const { viewBox, inner } = BRUSH_ICONS[name];
  return <svg className={className} viewBox={viewBox} aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: inner }} {...rest} />;
}

/** On along a line, beside the words it follows; step: to the next of several. Small beside small words: className="icon-arrow--sm". */
export const ArrowIcon = ({ step, className }) => <Icon name={step ? 'step' : 'forward'} isLow className={cx('icon-arrow', className)} />;

/** Sign out: a door, with an arrow stepping out of it. */
export const SignOutIcon = ({ className }) => <Icon name="exit" className={cx('icon-signout', className)} />;

/** You: head and shoulders, the same quiet figure for everyone (i-head, i-body). */
export const YouIcon = withIconDesign(
  ({ className }) => <BrushIcon name="you" className={cx('icon-you', className)} />,
  () => 'profile',
);

/** The line under a text button: the logo's lower wave pressed flat (l-base, l-ink). */
export const InkLine = ({ className, ...rest }) => (
  <BrushIcon name="line" className={cx('ink-line', className)} preserveAspectRatio="none" {...rest} />
);
