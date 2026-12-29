import { Fragment, useState } from 'react';
import { headingId, SectionHead } from '#sections/parts/SectionHead.jsx';
import { LineDissolve } from './LineDissolve.jsx';
import { FIRES } from './photos.js';
import '#sections/parts/section.css';
import './line-fires.css';

/** The sentence cut at the names of the five, in their order: what is before the first, then what follows each. */
function cutAt(text, names) {
  const parts = [];
  let rest = text;
  // (where they are told off, not where one of them stands by chance before)
  let from = rest.lastIndexOf(names[0]);
  names.forEach((name) => {
    from = rest.indexOf(name, from);
    parts.push(rest.slice(0, from));
    rest = rest.slice(from + name.length);
    from = 0;
  });
  return [...parts, rest];
}

/** The five fires: their names in the sentence are what one presses, and each brings its photograph into the one frame, out of the page's right edge. */
export function LineFires({ words }) {
  const [at, setAt] = useState(0);
  const [start, ...after] = cutAt(words.text, words.five.map(({ word }) => word));
  return (
    <section id="fires" className="program-section line-fires" aria-labelledby={headingId('fires')}>
      <div className="line-fires__words">
        <SectionHead id="fires" className="line-fires__head" title={words.heading} />
        <p className="line-fires__text t-lede">
          {start}
          {words.five.map(({ word }, i) => {
            const [, mark, rest] = after[i].match(/^(\S*)([^]*)$/);
            return (
              <Fragment key={word}>
                {/* (a comma stays with its name) */}
                <span className="line-fires__kept">
                  <button type="button" className="line-fires__name" aria-pressed={at === i} onClick={() => setAt(i)}>{word}</button>
                  {mark}
                </span>
                {rest}
              </Fragment>
            );
          })}
        </p>
      </div>
      {/* (a press on the photograph is an extra for the hand) */}
      <LineDissolve className="line-fires__photo" photo={FIRES[at]} onClick={() => setAt((at + 1) % FIRES.length)} />
    </section>
  );
}
