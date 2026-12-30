import { useState } from 'react';
import { Crossing } from './Crossing.jsx';
import './crossing-anew.css';

/**
 * A word, or a photograph, that changes: the new word crosses over from the paper once more, and the new photograph comes up over the last one, which stays
 * under it until then. Given the same as Crossing.
 */
export function CrossingAnew({ word, photo, ...rest }) {
  const is = `${photo} ${word}`;
  const [all, setAll] = useState([{ is, word, photo, crop: rest.crop }]);
  if (all.at(-1).is !== is) setAll([...all.filter((one) => one.is !== is), { is, word, photo, crop: rest.crop, isNew: true }]);
  return all.map((one) => {
    const goes = one.is !== is;
    return (
      <Crossing
        key={one.is}
        {...rest}
        word={one.word}
        photo={one.photo}
        crop={one.crop}
        eager
        className={one.isNew && 'across-crossing--anew'}
        data-goes={goes || undefined}
        aria-hidden={goes || undefined}
        onAnimationEnd={(e) => e.target === e.currentTarget && !goes && setAll((now) => now.filter((other) => other.is === one.is))}
      />
    );
  });
}
