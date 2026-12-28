import { useRef, useState } from 'react';
import { EveryWord } from '#sections/parts/list/find/EveryWord.jsx';
import { SearchField } from '#sections/parts/list/find/SearchField.jsx';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import { useNavGives } from '#nav/useNavGives.js';
import { arrowsAlong } from '#sections/parts/list/find/arrowsAlong.js';
import { useLookUp } from './useLookUp.js';
import './search-sky.css';

/**
 * The search as looking up. At rest a field of dark glass in the night; pressed, the head's own valley sinks to
 * the foot of the window, title, tags and films go, and there is only night: the field, its glass gone, is a line
 * drawn with the brush in gold, and words come up under it one after another. With an answer the valley
 * sinks out of sight, and what is found stands on the night (Search.onNight).
 * It is one painting all the while: only its place changes, so there is nothing to lay over one another.
 * What it is given: src/sections/parts/list/find/README.md, "Its parts".
 */
export function SearchSky({ words, search, choose, one, first, field, finding, held, hold, begin, close, openAll }) {
  const whole = useRef(null);
  const night = useRef(null);
  const stars = useRef(null);
  const { answered, finds } = search;
  const used = held || finding;
  // What was found goes first, then all comes back
  const up = used || finds;
  const asked = answered || finds;
  // What the page opens with is there; only what is pressed moves
  const hydrated = useHydrated();
  const [still, setStill] = useState(null);
  if (hydrated && still === null) setStill(finding);
  if (still && !finding) setStill(false);
  useLookUp(whole, night, up, one);
  useNavGives(up && !finds ? 'foot' : null);

  const look = () => {
    begin();
    hold(true);
  };
  /** e: the press on its ×, or on the night; none from the keyboard */
  const leave = (e) => {
    // A finger is done with the keyboard; the keys go on from the field
    if (e?.detail) field.current.blur();
    else field.current.focus({ preventScroll: true });
    close();
  };

  return (
    <div
      className={cx('search-sky', up && 'is-up', asked && 'is-asked', still && 'is-still')}
      ref={whole}
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown' && e.target === field.current && !asked) {
          e.preventDefault();
          if (up) stars.current.querySelector('a, button').focus();
          else look();
        }
      }}
    >
      <div className="search-sky__night" ref={night} onClick={leave} aria-hidden="true" />
      <div className="search-sky__line">
        <span className="search-sky__glass" />
        <SearchField ref={field} {...{ words, search, choose }} subject={one} open={used} onOpen={look} onClose={leave} className="search-sky__field" />
        <span className="search-sky__stroke" />
      </div>
      <ul
        className="search-sky__stars"
        ref={stars}
        inert={!up || asked}
        onKeyDown={(e) => {
          if (e.key === 'Escape') leave();
          else if (!arrowsAlong(e) && e.key === 'ArrowUp') field.current.focus();
        }}
      >
        {first.map(({ key, name, link }, i) => (
          <li key={key} style={{ '--i': i }}>
            <a className="search-sky__star t-statement-m" {...link}>
              <span>{words.short[key] ?? name}</span>
            </a>
          </li>
        ))}
        <li style={{ '--i': first.length }}>
          <EveryWord words={words} onClick={openAll} className="search-sky__every" />
        </li>
      </ul>
    </div>
  );
}
SearchSky.root = 'has-sky';
SearchSky.over = 'title tags list';
SearchSky.onNight = true;
