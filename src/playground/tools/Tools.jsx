import { useEffect, useRef, useState } from 'react';
import { choose } from '#studies/study.js';
import { useKeysOrPointer } from '#studies/useKeysOrPointer.js';
import { cx } from '#lib/cx.js';
import { Choices, isLong, Pick } from './Choices.jsx';
import { GROUNDS } from './grounds.js';
import { ALL, NO_ROOM, ROOMS, say } from './look.js';
import { Versions } from './Versions.jsx';
import './tools.css';

const BY_HAND = '0';
const SPEED_WORDS = [['1', 'normal'], ['0.25', '¼ as fast'], ['0.1', '¹⁄₁₀'], [BY_HAND, 'by hand']];
const WIDTHS = [NO_ROOM, ...ROOMS];
/** Safari lets the address change only so often, so a hand on the slider is waited for (ms). */
const AT_REST = 250;

/**
 * The tools a piece is looked at by, at the foot of the window however long the piece is: what moves in it, played and
 * slowed down, and how it stands. Its ground, its width and the site's colours are behind More. Each writes the address (look.js).
 * move(state): takes it to another state;  tell(what, detail): a word to the stage
 */
export function Tools({ look, move, tell }) {
  const { states, ways, grounds, theme } = look;
  const root = useRef(null);
  const [isMore, setMore] = useState(look.on !== grounds[0] || look.room !== NO_ROOM || look.isStill || theme.current !== theme.own);
  useKeysOrPointer(root);
  const sayAll = (names, said = (n) => n) => names.map((n) => [n, n === ALL ? 'all' : said(n)]);
  return (
    <div className="tool play-tool tool__glass play-tools" ref={root}>
      {look.versions.length > 1 && <Versions look={look} />}
      {ways.length > 0 && <Player look={look} tell={tell} />}
      {states.length > 1 && <Choices label="State" options={sayAll(states)} value={look.way ? null : look.state} onChoose={(s) => move(s)} />}
      {isMore && grounds.length > 1 && <Choices label="Ground" options={sayAll(grounds, (g) => GROUNDS[g].label)} value={look.on} onChoose={(g) => say('on', g, grounds[0])} />}
      {isMore && <Choices label="Width" options={WIDTHS.map((w) => [w, w === NO_ROOM ? 'this window' : w])} value={look.room} onChoose={(r) => say('room', r, NO_ROOM)} />}
      {isMore && <Choices label="Colours" options={theme.options.map((o) => [o.name, o.label])} value={theme.current} onChoose={(t) => choose(theme, t)}>
        <Check label="reduced motion" on={look.isStill} onTurn={(on) => say('motion', on ? '0' : '1', '1')} />
      </Choices>}
      {isMore && !ways.length && <Speed look={look} tell={tell} />}
      <button type="button" className="tool__press tool__quiet play-tools__more t-meta" aria-expanded={isMore} onClick={() => setMore(!isMore)}>
        {isMore ? 'Less' : 'More'}
      </button>
    </div>
  );
}

/** What moves: played by a press, and again by the next, as fast as one likes. */
function Player({ look, tell }) {
  const { ways, way } = look;
  const said = (one) => one.replace('.', ' → ');
  const isList = isLong(ways.map(said));
  const play = (one) => {
    if (one === way) tell('again');
    else say('way', one);
  };
  return (
    <>
      <div className="choices play-tools__player" role="group" aria-label="Movements">
        <button type="button" className="tool__press play-tools__play t-meta" onClick={() => play(way ?? ways[0])}>
          <span className="play-tools__sign" aria-hidden="true" />
          {way ? 'Again' : 'Play'}
        </button>
        <div className="choices__row">
          {isList && <Pick options={ways.map((one) => [one, said(one)])} value={way} onChoose={play} none="a movement" aria-label="Movement" />}
          {!isList && ways.map((one) => (
            <button key={one} type="button" className="tool__press choices__one t-meta" aria-pressed={one === way} onClick={() => play(one)}>
              {said(one)}
            </button>
          ))}
        </div>
      </div>
      <Speed look={look} tell={tell} />
    </>
  );
}

function Speed({ look, tell }) {
  return (
    <Choices label="Speed" options={SPEED_WORDS} value={look.speed} onChoose={(s) => say('speed', s, '1')}>
      {look.way && look.speed !== BY_HAND && <Check label="over and over" on={look.isOver} onTurn={(on) => say('over', on ? '1' : '0', '0')} />}
      {look.speed === BY_HAND && <Through at={look.at} tell={tell} />}
    </Choices>
  );
}

/** Something that is on or off, after a choice. */
const Check = ({ label, on, onTurn }) => (
  <label className={cx('tool__press', 'choices__one', 'play-tools__check', 't-meta')}>
    <input type="checkbox" className="choices__radio" checked={on} onChange={(e) => onTurn(e.target.checked)} />
    {label}
  </label>
);

/** The slider through a movement that is stopped, and how far into it one is. */
function Through({ at, tell }) {
  const [now, setNow] = useState(at);
  const [length, setLength] = useState(0);
  useEffect(() => {
    const hear = (e) => setLength(e.detail);
    window.addEventListener('playground:length', hear);
    // It says how long it is with every word of where to stand
    tell('at', at);
    return () => window.removeEventListener('playground:length', hear);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const later = setTimeout(() => say('at', String(now), '0.5'), AT_REST);
    return () => clearTimeout(later);
  }, [now]);
  return (
    <label className="through t-meta">
      <span className="visually-hidden">How far through the movement</span>
      <input
        type="range"
        className="through__slider"
        min="0"
        max="1"
        step="0.005"
        value={now}
        onChange={(e) => {
          setNow(Number(e.target.value));
          tell('at', Number(e.target.value));
        }}
      />
      <span className="through__time tool__quiet">{length ? `${Math.round(now * length)} of ${Math.round(length)} ms` : 'Play a movement first'}</span>
    </label>
  );
}
