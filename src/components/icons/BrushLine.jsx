import './brush-line.css';

/**
 * The brush's line under a word, drawn from the left as one is near it, and gone by light. It lies at the
 * foot of the nearest positioned element, as long as it.
 * What it stands in says when it is there: `--near: 1`
 */
export const BrushLine = () => <span className="brush-line" aria-hidden="true" />;
