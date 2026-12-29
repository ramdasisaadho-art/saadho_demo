import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { StepButton } from '#components/StepButton.jsx';
import { say } from '#lib/talks/tell.js';
import './role-bar.css';

/**
 * Over a role that is read: the way back to the list, and to the role before and after it.
 * roles: those of the list, in its order;  at: which is read
 */
export function RoleBar({ words, roles, at, back, turnTo }) {
  const step = (dir) => () => turnTo(roles[at + dir].key);
  return (
    <div className="walk-role-bar t-meta">
      <button type="button" className="walk-role-bar__back t-strong" onClick={back}>
        <ArrowIcon className="icon-arrow--sm" />
        {words.filters.all}
      </button>
      <div className="walk-role-bar__steps">
        <StepButton dir={-1} label={words.detail.before} disabled={at <= 0} onClick={step(-1)} />
        <span aria-live="polite">{say(words.list.shown, { n: at + 1, all: roles.length })}</span>
        <StepButton dir={1} label={words.detail.next} disabled={at >= roles.length - 1} onClick={step(1)} />
      </div>
    </div>
  );
}
