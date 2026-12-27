import { useId, useState } from 'react';
import { MoreLink } from '#components/MoreLink.jsx';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { letBySelf, useKept } from '#components/talks/kept.js';
import { langOf, say, timeInWords } from '#lib/talks/tell.js';
import { BySelfSwitch } from '../more/BySelfSwitch.jsx';
import './pebble-years.css';

/** How many films of a year are shown. */
const FILMS = 4;

/** A few of a year's talks, from all through it. */
const someOf = (talks) => (talks.length <= FILMS ? talks : Array.from({ length: FILMS }, (_, i) => talks[Math.floor((i * talks.length) / FILMS)]));

/**
 * The pebble grown into the years: all of them in a row, and of the one looked at its months and a few films. A press
 * on a year shows it, the arrows go along them; a month, or "Go to 2019", goes there in the list; a film to its page.
 * Last, where the list can go on by itself (way.comesBySelf), the switch for that, the same as at the list's foot. It leaves the paper open.
 * What it is given: BarPebble.jsx
 */
export function PebbleYears({ words, way, month, fold }) {
  const { times, link, all } = way;
  const { comesBySelf } = useKept();
  const id = useId();
  const [looked, look] = useState(month.slice(0, 4));
  const year = times.find(({ key }) => key === looked) ?? times[0];
  const talks = all.slice(year.at, year.at + year.count);
  const going = (time) => {
    const { onClick, ...rest } = link(time);
    return {
      ...rest,
      onClick: (e) => {
        // The keyboard goes on to the talk that is come to, so it isn't taken back
        if (!e.defaultPrevented) document.activeElement.blur();
        onClick(e);
        if (e.defaultPrevented) fold('press');
      },
    };
  };
  const along = (e) => {
    const at = times.indexOf(year);
    const to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: times.length - 1 }[e.key];
    if (to === undefined || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    const next = times[Math.min(Math.max(to, 0), times.length - 1)];
    look(next.key);
    document.getElementById(`${id}-${next.key}`).focus();
  };
  const { onClick, href } = going(year.key);
  return (
    <div className="pebble-years">
      <div className="pebble-years__all pebble__comes" role="tablist" aria-label={words.more.years} onKeyDown={along}>
        {times.map(({ key }) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`${id}-${key}`}
            className="pebble-years__year t-statement-s"
            aria-selected={key === year.key}
            aria-controls={`${id}-year`}
            tabIndex={key === year.key ? 0 : -1}
            data-first={key === year.key || undefined}
            onClick={() => look(key)}
          >
            <span>{key}</span>
          </button>
        ))}
      </div>
      <div className="pebble-years__looked no-bar" data-turned={year.key !== month.slice(0, 4) || undefined} role="tabpanel" id={`${id}-year`} aria-labelledby={`${id}-${year.key}`} data-scrolls>
        <ul className="pebble-years__months pebble__comes" aria-label={say(words.more.yearMonths, { year: year.key })}>
          {year.months.map(({ key }) => (
            <li key={key}>
              <a className="pebble-years__month t-body-s" {...going(key)} aria-current={key === month ? 'true' : undefined}>
                <span aria-hidden="true">{timeInWords(key, { short: true })}</span>
                <span className="visually-hidden">{timeInWords(key)}</span>
              </a>
            </li>
          ))}
        </ul>
        <ul className="pebble-years__films no-bar pebble__comes" key={year.key} data-scrolls>
          {someOf(talks).map((talk) => (
            <li key={talk.id} className="pebble-years__film">
              <TalkStill talk={talk} soon />
              <a className="pebble-years__title t-meta" href={`/talks/${talk.id}`} lang={langOf(talk.title)}>
                {talk.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="pebble-years__foot pebble__comes">
        <span className="pebble-years__count t-meta">{year.count === 1 ? words.list.one : say(words.more.talks, { n: year.count })}</span>
        <MoreLink label={year.at ? say(words.more.goTo, { time: year.key }) : words.more.toNewest} href={href} onClick={onClick} />
      </div>
      {way.comesBySelf && (
        <div className="pebble-years__self pebble__comes">
          <BySelfSwitch isOn={comesBySelf} set={letBySelf} words={words} />
        </div>
      )}
    </div>
  );
}
