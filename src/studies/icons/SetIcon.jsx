import { artOf } from '#components/icons/strokes.js';
import '#components/icons/icon.css';
import { drawingOf } from './sets.js';

/** One icon of a set, by itself, where sets stand beside each other. On a page it is always <Icon name>, of the set that is chosen. */
export const SetIcon = ({ set, name, size = 20 }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: artOf(drawingOf(set, name)) }} />
);
