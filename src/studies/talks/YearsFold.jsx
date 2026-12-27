import { useId } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useNavGives } from '#nav/useNavGives.js';
import { TurningYear } from '#sections/Talks/bar/TurningYear.jsx';
import { YearsPanel } from '#sections/Talks/more/YearsPanel.jsx';
import { useYearsOpen } from './useYearsOpen.js';
import './years-fold.css';

/**
 * The year in the header's line (BarHeader), and what it opens: every year, and the months of this one, on the
 * header's own paper, which unfolds from its edge as it does for the site's sections. The header keeps its
 * paper until it has folded away.
 * What it is given: as `Years` in MoreYears.jsx. children: the year
 */
export function YearsFold({ words, times, link, read, said, children }) {
  const id = useId();
  const { state, whole, button, paper, toggle, close } = useYearsOpen();
  const open = state === 'open';
  useNavGives(state === 'closed' ? null : 'middle end paper');
  return (
    <span className="years-fold" ref={whole}>
      <button type="button" className="years-fold__year t-heading" ref={button} aria-expanded={open} aria-controls={id} onClick={toggle}>
        <span className="visually-hidden">{said}. </span>
        <TurningYear year={children} />
        <PenIcon name="down" />
        <span className="visually-hidden">. {words.more.years}</span>
      </button>
      <div className="years-fold__paper" ref={paper} data-open={open ? '' : undefined} inert={!open}>
        <div className="years-fold__inner container">
          <YearsPanel bare id={id} {...{ words, times, link, read }} onGone={close} />
        </div>
      </div>
    </span>
  );
}
