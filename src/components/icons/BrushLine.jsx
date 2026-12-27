import { cx } from '#lib/cx.js';
import './brush-line.css';

/**
 * The brush's line under a word, drawn from the left as one is near it, and gone by light. It lies at the
 * foot of the nearest positioned element, as long as it.
 * What it stands in says when it is there: `--near: 1`
 * comes: it is drawn as it is first there too, for a line that comes with what it stands in
 * ink:   it is drawn in the colour of the words over it, on a ground that isn't the page's paper; else in clay
 */
export const BrushLine = ({ comes = false, ink = false }) => <span className={cx('brush-line', comes && 'brush-line--comes', ink && 'brush-line--ink')} aria-hidden="true" />;
