import { useState } from 'react';
import './passing.css';

/** Words that give way to others where they stand: the light of the ones goes, then that of the others comes.
    name: tells the ones from the others;  children: what stands there now */
export function Passing({ name, className, lang, children }) {
  const [shown, setShown] = useState([{ name, children, lang }]);
  const last = shown.at(-1);
  if (last.name !== name) setShown([last, { name, children, lang }]);
  return (
    <div className={`passing ${className}`}>
      {shown.map((one) => (
        <p key={one.name} lang={one.lang} aria-hidden={one.name !== name || undefined}>
          {one.name === name ? children : one.children}
        </p>
      ))}
    </div>
  );
}
