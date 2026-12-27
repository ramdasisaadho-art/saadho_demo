import { cx } from '#lib/cx.js';

/** The last step of SignInForm: a circle and a check draw themselves beside "You're signed in." */
export function SignInDone({ ref, className, words }) {
  return (
    <div ref={ref} className={cx(className, 'signin--done')} role="status">
      <svg className="signin__check" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="22.5" pathLength="1" />
        <path d="M15.5 24.5l6 6 11-12" pathLength="1" />
      </svg>
      <p className="signin__done-text t-statement-s">{words.done}</p>
    </div>
  );
}
