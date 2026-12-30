import { useEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { formIdOf } from './roleForm.js';
import './role-foot.css';

/**
 * The foot of an open role: Apply, and while the requirements are still further down, the way to them. Where the role is longer than the window it stands
 * at the window's foot, and what one reads goes under it; at the role's end it lies where it belongs.
 * form: the application, made out for the role;  words: { apply, requirements };  needs: a ref to the name over the requirements;  count: how many there are
 */
export function RoleFoot({ role, form, words, needs, count }) {
  const foot = useRef(null);
  const isAhead = useIsAhead(needs, foot);
  const go = (e) => {
    needs.current.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
    // By the keyboard or a screen reader one goes on reading there
    if (e.detail === 0) needs.current.focus({ preventScroll: true });
  };
  return (
    // (What comes and goes by light is what stands on it: its paper is there at once, and the words under it don't show through)
    <div className="role-foot" ref={foot}>
      <div data-part><FormButton id={formIdOf(role.key)} form={form} label={words.apply} /></div>
      <button type="button" className={cx('role-foot__way t-meta', isAhead && 'is-ahead')} data-part inert={!isAhead} onClick={go}>
        <span className="t-strong">{words.requirements}</span>
        <span className="role-foot__count">{count}</span>
        <PenIcon name="down" />
      </button>
    </div>
  );
}

/** Whether a part begins further down than one sees: under the window's foot, or under what stands there. Not until that is known. */
function useIsAhead(part, foot) {
  const [isAhead, setAhead] = useState(false);
  useEffect(() => {
    let seen;
    const watch = () => {
      seen?.disconnect();
      const covered = foot.current.offsetHeight + (parseFloat(getComputedStyle(foot.current).bottom) || 0);
      // All that is over that line counts as seen, however far up it is
      seen = new IntersectionObserver((all) => setAhead(!all.at(-1).isIntersecting), { rootMargin: `9999999px 0px ${-Math.round(covered)}px` });
      seen.observe(part.current);
    };
    watch();
    window.addEventListener('resize', watch);
    return () => {
      window.removeEventListener('resize', watch);
      seen.disconnect();
    };
  }, [part, foot]);
  return isAhead;
}
