import { useEffect, useState } from 'react';
import { cx } from '#lib/cx.js';
import { px } from '#lib/motion.js';
import { watchGone } from '#sections/parts/list/find/useGoneBy.js';
import './role-strip.css';

/**
 * What the way out stands on while one reads a long role on a narrow screen: a strip of the sheet's paper under the header, with the role's name, small.
 * It is there once the name itself has gone up under the header, and the words fade under its edge: none is ever under the ×. It fills what it lies in.
 * name: a ref to the name;  isOpen: whether the role is
 */
export function RoleStrip({ title, name, isOpen }) {
  const [isOn, setOn] = useState(false);
  // It stays as the role folds back; as it opens again, how it was left is forgotten
  const [was, setWas] = useState(isOpen);
  if (was !== isOpen) {
    setWas(isOpen);
    if (isOpen) setOn(false);
  }
  useEffect(() => watchGone(name.current, { line: px('--nav-h'), back: 0, tell: setOn }), [name, isOpen]);
  return (
    // (What comes and goes with the sheet is the name: the paper is there at once, as the foot's is)
    <div className={cx('role-strip', isOn && 'is-on')} aria-hidden="true">
      <span className="role-strip__name t-meta t-strong" data-part>{title}</span>
    </div>
  );
}
