import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';

/** The last step of SignInForm: a circle draws itself beside "You're signed in.", and the brush ticks it off. */
export function SignInDone({ ref, className, words }) {
  return (
    <div ref={ref} className={cx(className, 'signin--done')} role="status">
      <span className="signin__check">
        <svg className="signin__circle" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="22.5" pathLength="1" />
        </svg>
        <PenIcon name="tick" />
      </span>
      <p className="signin__done-text t-statement-s">{words.done}</p>
    </div>
  );
}
