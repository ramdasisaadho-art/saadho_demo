import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { Words } from '../../given/Words.jsx';
import { lettersOf } from './lettersOf.js';
import { VerseEnd } from './VerseEnd.jsx';
import './verse.css';

/** A quotation of more letters than this is a passage, and is set a step smaller. */
const LONG = 170;

/**
 * A quotation as the verse that what follows explains: large, wide, on the page's axis. Its lines come one after the other,
 * from the first.
 * isFirst: the one the article opens with, a step larger still
 */
export function Verse({ html, name, isFirst }) {
  const verse = useRef(null);
  const isHere = useInView(verse);
  return (
    <figure ref={verse} className={cx('verse', isFirst && 'verse--first', lettersOf(html) > LONG && 'verse--long', isHere && 'is-here')}>
      <Words as="blockquote" className="verse__says" html={html} />
      <VerseEnd name={name} drawn={isHere} className="verse__end" />
    </figure>
  );
}
