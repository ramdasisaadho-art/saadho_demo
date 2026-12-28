import { useEffect, useRef } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { say, timeInWords } from '#lib/talks/tell.js';
import { Turns } from '#components/Turns.jsx';
import './pebble-words.css';

/**
 * What the pebble says, each a word that opens its page: the year one is in, the subject, the language and the length.
 * What is chosen of the last three stands there in place of their names, and its × takes it off. How much room there
 * is for them, and where each stands, is usePebbleShape's (`data-signs`).
 * now, change:   what is on show, and what a press on it does, read aloud
 * month, goesFar: the month one is in;  whether there are other years to go to
 * has:           which of them it has; the line of the others is in sight still (find/README.md, "From the head into the bar")
 * saysSubject:   the subject that is chosen is said here; else it is "Every subject", and the chosen one is lit in the page
 * open, toggle(kind): the page that is open;  the press that opens it
 * given:         what the head is given;  takesOff(press): what a × does
 */
export function PebbleWords({ words, now, change, month, goesFar, has, saysSubject, open, toggle, given, takesOff }) {
  const { subject, among, saved, ways, choose } = given;
  const isChosen = Boolean(subject || among || saved?.on);
  const brief = subject && words.short[subject.key];
  const set = ways.filter((way) => way.value);
  const labels = set.map((way) => way.options.find(({ value }) => value === way.value).label);
  const names = ways.map(({ key }) => words.heads[key]).join(', ');
  const year = month?.slice(0, 4);
  return (
    <>
      {month && (
        <One kind="years" is={has.years}>
          {goesFar ? (
            <button type="button" className="pebble__word t-body-s" data-opens="years" aria-expanded={open === 'years'} onClick={toggle('years')}>
              <span className="visually-hidden">{say(words.more.from, { time: timeInWords(month) })}. </span>
              <Turns is={year}>{year}</Turns>
              <PenIcon name="down" />
              <span className="visually-hidden">. {words.more.years}</span>
            </button>
          ) : (
            <span className="pebble__word t-body-s">
              <Turns is={year}>{year}</Turns>
            </span>
          )}
        </One>
      )}
      <One kind="subjects" is chosen={isChosen && saysSubject && now} off={() => choose({ topic: null, tag: null })} {...{ words, takesOff }}>
        <button type="button" className="pebble__word t-body-s" data-opens="subjects" aria-expanded={open === 'subjects'} onClick={toggle('subjects')}>
          {isChosen && saysSubject ? (
            <>
              <span className="pebble__name" data-word>{brief ? <><span className="pebble__long">{now}</span><span className="pebble__brief">{brief}</span></> : now}</span>
              <span className="visually-hidden">. {change}</span>
            </>
          ) : (
            <>
              <span className="pebble__every" data-word>{words.subjects.every}</span>
              <span className="pebble__short" aria-hidden="true">{words.bar.subjects}</span>
              <PenIcon name="down" />
            </>
          )}
        </button>
      </One>
      {ways.length > 0 && (
        <One kind="ways" is={has.ways} chosen={labels.join(', ')} off={() => choose(Object.fromEntries(set.map(({ key }) => [key, null])))} {...{ words, takesOff }}>
          <button type="button" className="pebble__word t-body-s" data-opens="ways" aria-expanded={open === 'ways'} onClick={toggle('ways')}>
            {set.length ? (
              <span className="pebble__name">
                {labels.map((label, i) => (
                  <span key={label}>{label}{i < labels.length - 1 && ', '}</span>
                ))}
              </span>
            ) : (
              <>
                <span className="pebble__names">{names[0].toUpperCase() + names.slice(1)}</span>
                <span className="pebble__sign"><PenIcon name="narrow" /></span>
                <PenIcon name="down" />
              </>
            )}
          </button>
        </One>
      )}
    </>
  );
}

/** One of them in its place, which it comes to and leaves by light, as does what it says. chosen: the name of what is chosen,
    which can be taken off here: the keyboard then goes on to the word */
function One({ kind, is, chosen, off, words, takesOff, children }) {
  const one = useRef(null);
  const goesOn = useRef(null);
  useEffect(() => {
    if (goesOn.current) one.current.querySelector('button:not([data-goes] *)').focus(goesOn.current);
    goesOn.current = null;
  }, [chosen]);
  return (
    <span className="pebble__one" data-kind={kind} data-has={is || undefined} inert={!is} ref={one}>
      <Turns is={chosen || kind}>
        <span className="pebble__said" data-chosen={chosen ? '' : undefined}>
          {children}
          {chosen && (
            <button
              type="button"
              className="pebble__off"
              aria-label={`${chosen}: ${words.sentence.takeOff}`}
              onClick={(e) => {
                goesOn.current = { preventScroll: true, focusVisible: e.detail === 0 };
                takesOff(off);
              }}
            >
              <PenIcon name="close" />
            </button>
          )}
        </span>
      </Turns>
    </span>
  );
}
