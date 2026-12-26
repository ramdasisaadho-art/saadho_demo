import { useEffect, useState } from 'react';
import { choose } from '#studies/study.js';
import { Choices } from './Choices.jsx';
import { GROUNDS } from './grounds.js';
import { ALL, NO_ROOM, ROOMS, say } from './look.js';
import './tools.css';

const SPEED_WORDS = [['1', 'as it is'], ['0.25', '¼'], ['0.1', '¹⁄₁₀'], ['0', 'stopped']];
/** Safari lets the address change only so often, so a hand on the slider is waited for (ms). */
const AT_REST = 250;

/** The tools a piece is looked at by; each writes the address (look.js). move(state): takes it to another
    state;  tell(what, detail): a word to the stage */
export function Tools({ look, move, tell }) {
  const { states, ways, grounds, versions, theme } = look;
  const sayAll = (names, said = (n) => n) => names.map((n) => [n, n === ALL ? 'all' : said(n)]);
  const play = (way) => {
    if (way === look.way) tell('again');
    else say('way', way);
  };
  return (
    <div className="play-tools">
      {states.length > 1 && (
        <Choices label="State" options={sayAll(states)} value={look.way ? null : look.state} onChoose={(s) => move(s)} />
      )}
      {ways.length > 0 && (
        <div className="choices" role="group" aria-label="The way between two states">
          <p className="choices__label t-label">Way</p>
          <div className="choices__row">
            {ways.map((way) => (
              <button key={way} type="button" className="choices__one t-meta" aria-pressed={way === look.way} onClick={() => play(way)}>
                {way.replace('.', ' → ')}
              </button>
            ))}
            {look.way && look.speed !== '0' && <Check label="over and over" on={look.isOver} onTurn={(on) => say('over', on ? '1' : '0', '0')} />}
          </div>
        </div>
      )}
      {versions.length > 1 && <Choices label="Version" options={sayAll(versions)} value={look.version} onChoose={(v) => say('version', v, look.ownVersion)} />}
      {grounds.length > 1 && <Choices label="On" options={sayAll(grounds, (g) => GROUNDS[g].label)} value={look.on} onChoose={(g) => say('on', g, grounds[0])} />}
      <Choices label="Speed" options={SPEED_WORDS} value={look.speed} onChoose={(s) => say('speed', s, '1')}>
        {look.speed === '0' && <Through at={look.at} tell={tell} />}
      </Choices>
      <Choices label="Room" options={[NO_ROOM, ...ROOMS]} value={look.room} onChoose={(r) => say('room', r, NO_ROOM)} />
      <Choices label="Theme" options={theme.options.map((o) => [o.name, o.label])} value={theme.current} onChoose={(t) => choose(theme, t)} />
      <div className="choices">
        <p className="choices__label t-label">Motion</p>
        <div className="choices__row">
          <Check label="reduced" on={look.isStill} onTurn={(on) => say('motion', on ? '0' : '1', '1')} />
        </div>
      </div>
    </div>
  );
}

/** Something that is on or off. */
const Check = ({ label, on, onTurn }) => (
  <label className="choices__one t-meta">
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
      <span className="through__time">{length ? `${Math.round(now * length)} of ${Math.round(length)} ms` : 'nothing moves'}</span>
    </label>
  );
}
