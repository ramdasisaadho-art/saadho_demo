import { cx } from '#lib/cx.js';
import { BRUSH_ICONS } from './brushIcons.js';
import { withIconDesign } from './iconDesign.jsx';
import './brush-icons.css';

/*
  The interface icons, drawn with the logo's brush (brushIcons.js, from saadho-animations).
  Each keeps its named groups, so the places that use it can move them: the arrow leans
  on a button and is drawn on in a list row, Sign out's arrow steps out of its door, the
  You figure bows and soaks up ink. All are decorative: the words beside them say it.
*/
// TODO(perf, mid): the arrow is 3 KB of path and stands 40 to 48 times in every page, 120 to 145 KB of its HTML, most of it in
// closed panels of the navigation. Write each group once, as a <symbol> at the top of the page, and here a <use> for each part, with the classes the
// CSS moves (a-shaft, a-head) on the <use>, for a rule from outside doesn't reach into one. It packs well, so little less is sent; what is
// gained is HTML to read (over a third of a program's page) and memory. The same holds for the logo, twice 16 KB (components/Logo.jsx).
function BrushIcon({ name, className, ...rest }) {
  const { viewBox, inner } = BRUSH_ICONS[name];
  return (
    <svg
      className={className}
      viewBox={viewBox}
      aria-hidden="true"
      focusable="false"
      // Our own drawings, generated from saadho-animations (scripts/sync-brush-icons.mjs)
      dangerouslySetInnerHTML={{ __html: inner }}
      {...rest}
    />
  );
}

/** The arrow: a short wave for a shaft, and its head (a-shaft, a-head). */
export const ArrowIcon = withIconDesign(
  ({ className }) => <BrushIcon name="arrow" className={cx('icon-arrow', className)} />,
  ({ step }) => step ? 'step' : 'forward',
);

/** Sign out: a door, with an arrow stepping out of it (so-door, a-shaft, a-head). */
export const SignOutIcon = withIconDesign(
  ({ className }) => <BrushIcon name="signOut" className={cx('icon-signout', className)} />,
  () => 'exit',
);

/** You: head and shoulders, the same quiet figure for everyone (i-head, i-body). */
export const YouIcon = ({ className }) => <BrushIcon name="you" className={cx('icon-you', className)} />;

/** The line under a text button: the logo's lower wave pressed flat (l-base, l-ink). */
export const InkLine = ({ className, ...rest }) => (
  <BrushIcon name="line" className={cx('ink-line', className)} preserveAspectRatio="none" {...rest} />
);
