import { useId } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { TurningYear } from './TurningYear.jsx';
import { YearsPanel } from './YearsPanel.jsx';
import { useYearsOpen } from './useYearsOpen.js';
import './years-leaf.css';

/**
 * The year in the pebble (BarPebble), which grows into a leaf of the same paper with every year, and the months
 * of this one: its words stay where they are, at the leaf's head.
 * What it is given: as `Years` in MoreYears.jsx. children: the year
 */
export function YearsLeaf({ words, times, link, read, said, children }) {
  const id = useId();
  const { state, whole, button, paper, toggle, close } = useYearsOpen();
  const open = state === 'open';
  return (
    <span ref={whole}>
      <button type="button" className="years-leaf__year t-statement-s" ref={button} aria-expanded={open} aria-controls={id} onClick={toggle}>
        <span className="visually-hidden">{said}. </span>
        <TurningYear year={children} />
        <PenIcon name="down" />
        <span className="visually-hidden">. {words.more.years}</span>
      </button>
      <div className="years-leaf" ref={paper} data-open={open ? '' : undefined} inert={!open}>
        <div className="years-leaf__paper">
          <YearsPanel bare id={id} {...{ words, times, link, read }} onGone={close} />
        </div>
      </div>
    </span>
  );
}
