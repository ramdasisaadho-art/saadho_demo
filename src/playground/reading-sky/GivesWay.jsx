import { useState } from 'react';
import { cx } from '#lib/cx.js';
import './gives-way.css';

/** What stands in one place and gives way to another: the light of the one goes, then that of the other comes. The one that
    goes can't be pressed nor come to. name: tells the ones from the others;  children: what stands there now */
export function GivesWay({ name, className, lang, children }) {
  const [shown, setShown] = useState([{ name, children, lang }]);
  const last = shown.at(-1);
  if (last.name !== name) setShown([last, { name, children, lang }]);
  // What it shows as it goes is what it showed last
  else if (last.children !== children) last.children = children; // eslint-disable-line react-hooks/immutability
  return (
    <div className={cx('gives-way', className)}>
      {shown.map((one) => {
        const isGone = one.name !== name;
        return (
          <div key={one.name} className={cx('gives-way__one', isGone && 'is-gone')} lang={one.lang} inert={isGone} aria-hidden={isGone || undefined}>
            {isGone ? one.children : children}
          </div>
        );
      })}
    </div>
  );
}
