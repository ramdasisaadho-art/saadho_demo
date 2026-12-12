import { cx } from '../lib/cx.js';
import { ArrowIcon } from './icons/BrushIcons.jsx';
import './arrow-list.css';

/**
 * Rows of pages in the light serif voice (arrow-list.css). Hovering a row, the others
 * step back; yours leans in and turns clay as a small brush arrow is drawn on beside it.
 *
 * items:    [{ label, href }]
 * size:     'md' (the header's section panels) | 'sm' (the small account card)
 * divided:  hairlines between rows, like the lists on the page (a parent can draw them in)
 * onNavigate: called when a row is followed (to close whatever holds the list)
 * Each row carries --i (its position), for parents that stagger the rows' arrival.
 */
export function ArrowList({ items, size = 'md', divided = false, className, onNavigate }) {
  return (
    <ul className={cx('arrow-list', `arrow-list--${size}`, divided && 'arrow-list--divided', className)}>
      {items.map((l, i) => (
        <li key={l.href + l.label} style={{ '--i': i }}>
          <a href={l.href} onClick={onNavigate}>
            <span>{l.label}</span>
            <ArrowIcon />
          </a>
        </li>
      ))}
    </ul>
  );
}
