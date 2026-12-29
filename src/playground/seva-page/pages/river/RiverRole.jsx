import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { arrives } from '#components/arrive/arrives.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Turns } from '#components/Turns.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { cx } from '#lib/cx.js';
import { ms, px, token } from '#lib/motion.js';
import { unfold } from '#lib/unfold.js';
import { sheetGrows } from './sheetGrows.js';
import './river-role.css';

/** Room between the header and what has just been folded, in px, if it would lie above the screen. */
const CLEAR = 24;

/**
 * An open role, as a line of the list that opens where it stands: a sheet of paper comes up under it, and out of it unfold what the role
 * is about and one line with its requirements and the way to apply. The requirements unfold under that line, and Apply goes down with
 * their edge. Whatever was pressed stands still. The same press, or Esc, folds it.
 *
 * words: `roles` of the page's;  applyTo(role): its form
 * isOpen, turn: whether it is open, and the press
 * alone: it is the only one there is: over its name stands its department, which no group says
 */
export function RiverRole({ role, words, applyTo, isOpen, turn, alone = false }) {
  const id = useId();
  const row = useRef(null);
  const opened = useRef(null);
  const needs = useRef(null);
  const cue = useRef(null);
  const [showsNeeds, setShowsNeeds] = useState(false);
  const { card, where, detail } = words;
  const Name = alone ? 'h3' : 'h4';
  const Part = alone ? 'h4' : 'h5';

  const turnWords = () => {
    const was = cue.current.offsetWidth;
    flushSync(turn);
    // The arrow stands after the words, and these are shorter now, or longer
    const by = (was - cue.current.offsetWidth) * token('--motion');
    cue.current.lastElementChild.animate({ translate: [`${by}px`, '0'] }, { duration: ms('--dur-unfold'), easing: token('--ease-unfold') });
  };
  const turnRole = () => sheetGrows(row.current, () => unfold(opened.current, turnWords, { top: () => px('--nav-h') + CLEAR + opened.current.offsetTop }));
  const turnNeeds = () => sheetGrows(row.current, () => unfold(needs.current, () => flushSync(() => setShowsNeeds(!showsNeeds)), { top: () => px('--nav-h') + CLEAR + needs.current.previousElementSibling.offsetHeight }));
  // (the form lies on the page's body, and what is pressed there comes by here as well)
  const onKeyDown = (e) => {
    if (e.key !== 'Escape' || !isOpen || !row.current.contains(e.target)) return;
    cue.current.focus({ preventScroll: true });
    turnRole();
  };

  return (
    <li className={cx('seva-river-role', isOpen && 'is-open')} ref={arrives} onKeyDown={onKeyDown}>
      <div className="seva-river-role__sheet" ref={row}>
        <div className="seva-river-role__head">
          <div className="seva-river-role__says">
            {alone && <p className="seva-river-role__department t-label">{role.department}</p>}
            <Name className="t-heading" id={`${id}-name`}>{role.title}</Name>
            <p className="seva-river-role__line t-body-s">{role.line}</p>
          </div>
          <div className="seva-river-role__facts t-body-s">
            {role.stipend !== undefined && <p className={cx('seva-river-role__tag', role.stipend && 'seva-river-role__tag--stipend')}>{role.stipend ? card.stipend : card.free}</p>}
            <p>{role.time}</p>
            <p>{where[role.where]} · {role.place}</p>
          </div>
          <button type="button" className="seva-river-role__cue t-meta t-strong" ref={cue} id={`${id}-cue`} aria-expanded={isOpen} aria-controls={`${id}-opened`} aria-labelledby={`${id}-cue ${id}-name`} onClick={turnRole}>
            <Turns is={isOpen ? 'close' : 'open'}>{isOpen ? detail.close : card.button}</Turns>
            <PenIcon name="down" />
          </button>
        </div>

        <div className="seva-river-role__opened" id={`${id}-opened`} ref={opened}>
          <div className="seva-river-role__in">
            <p className="seva-river-role__intro t-highlight">{role.intro}</p>
            <Part className="seva-river-role__part t-label">{detail.role}</Part>
            <Points of={role.does} />
            <div className={cx('seva-river-role__foot', showsNeeds && 'is-open')}>
              <Part className="seva-river-role__needs-name">
                <button type="button" className="seva-river-role__turn t-highlight" aria-expanded={showsNeeds} aria-controls={`${id}-needs`} onClick={turnNeeds}>
                  {detail.requirements} <span className="seva-river-role__count t-meta">{role.requirements.length}</span>
                  <PenIcon name="down" />
                </button>
              </Part>
              <div className="seva-river-role__needs" id={`${id}-needs`} ref={needs}>
                <Points of={role.requirements} inTwo={role.requirements.length > 3} />
              </div>
              <div className="seva-river-role__apply">
                <FormButton form={applyTo(role)} label={detail.apply} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

const Points = ({ of, inTwo }) => (
  <ul className={cx('seva-river-points', 't-body', inTwo && 'seva-river-points--in-two')}>
    {of.map((point) => (
      <li key={point}>
        <Ornament name="dot" className="seva-river-points__dot" />
        {point}
      </li>
    ))}
  </ul>
);
