import './brush-line.css';

/**
 * The brush's line under a word, drawn from the left as one is near it, and gone by light. It lies at the
 * foot of the nearest positioned element, as long as it.
 * What it stands in says when it is there: `--near: 1`
 * comes: it is drawn as it is first there too, for a line that comes with what it stands in
 */
export const BrushLine = ({ comes = false }) => <span className={comes ? 'brush-line brush-line--comes' : 'brush-line'} aria-hidden="true" />;
