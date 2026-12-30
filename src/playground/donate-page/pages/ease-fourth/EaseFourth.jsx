import { useState } from 'react';
import { EaseFourthFirst } from './EaseFourthFirst.jsx';
import { EaseFourthGiver } from './EaseFourthGiver.jsx';
import './ease-fourth.css';

export const theme = 'dusk';

/**
 * The top of the Donate page, said by the letters. “Donate”, and under it what one gives to, as four large lines on one photograph, which is that of the line
 * one points at. As one scrolls the photograph leaves as a page does, and takes three letters of “Donate” with it: what stays is “Dāna”, the first word of
 * “Dāna transforms the one who gives”, which stood under the photograph all along, beside those who give and one thought at a time.
 */
export default function EaseFourth({ words: { hero, dana, bar } }) {
  // What one would give to: the key of the one chosen (its words are open), of the one pointed at, and of the one last shown
  const [cause, setCause] = useState(null);
  const [near, setNear] = useState(null);
  const [last, setLast] = useState(hero.slides[0].key);
  // The two words: the first of the page's title, and the first of the next section's
  const [was, ...more] = hero.title.split(' ');
  const [is, ...says] = dana.heading.split(' ');

  return (
    <div className="ease-fourth">
      <EaseFourthFirst
        hero={hero}
        offer={bar.button}
        word={{ was, is }}
        more={more.join(' ')}
        cause={cause}
        shown={near ?? cause ?? last}
        onCause={(key) => {
          setCause(key === cause ? null : key);
          setLast(key);
        }}
        onNear={(key) => {
          setNear(key);
          if (key && !cause) setLast(key);
        }}
      />
      <EaseFourthGiver dana={dana} word={{ was, is }} more={says.join(' ')} hint={hero.hint} />
    </div>
  );
}
