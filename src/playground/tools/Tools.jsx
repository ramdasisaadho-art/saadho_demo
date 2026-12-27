import { useEffect, useState } from 'react';
import { write } from './address.js';
import { Choices, isLong, Pick } from './Choices.jsx';
import { GROUNDS } from './grounds.js';
import { ALL, NO_ROOM, ROOMS } from './look.js';
import { NO_THEME, THEMES } from '#studies/themes.js';
import './tools.css';

const BY_HAND = '0';
const SPEED_WORDS = [['1', 'normal'], ['0.25', '¼'], ['0.1', '¹⁄₁₀'], [BY_HAND, 'by hand']];
const WIDTHS = [[NO_ROOM, 'this window'], ...ROOMS.map((room) => [room, room])];
const COLOURS = [[NO_THEME, 'the site’s'], ...THEMES.map((theme) => [theme, theme])];
/** Safari lets the address change only so often, so a hand on the slider is waited for (ms). */
const AT_REST = 250;

/** How a state is said, where its name is short for something. */
const SAID = { near: 'pointer on it' };
const said = (state) => SAID[state] ?? state;
const saidWay = (way) => way.split('.').map(said).join(' → ');
/** Written into the address, or taken out of it where it needs no saying. */
const say = (key, value, unsaid) => write({ [key]: value === unsaid ? null : value });

/**
 * What one does with a piece, at the foot of the window: plays its movement, and takes it to a state; how fast, on what ground and
 * how wide is behind a word. Each writes the address (look.js).
 * hasGone:            one of several has been used, so no state is that of all;  chooseState(state)
 * tell(what, detail): a word to the frames
 */
export function Tools({ look, hasGone, chooseState, tell }) {
  const { states, ways, way, grounds, speed } = look;
  const isOwn = speed === '1' && !look.on && look.room === NO_ROOM && look.theme === NO_THEME && !look.isStill && !look.isOver;
  const [isMore, setMore] = useState(!isOwn);
  const play = (one) => {
    if (one === way) tell('again');
    else write({ way: one });
  };
  const next = way ?? ways.find((one) => one.startsWith(`${look.state}.`)) ?? ways[0];
  const inWords = states.map((state) => [state, state === ALL ? 'all' : said(state)]);
  const isList = isLong(inWords.map(([, word]) => word));
  const now = hasGone || way ? null : look.state;
  return (
    <div className="tools">
      {ways.length > 0 && <button type="button" className="tools__play t-meta" onClick={() => play(next)}><span className="tools__sign" aria-hidden="true" />{way ? 'Again' : 'Play'}</button>}
      {states.length > 1 && isList && <Pick options={inWords} value={now} onChoose={chooseState} none={way ? saidWay(way) : 'each its own'} aria-label="State" />}
      {states.length > 1 && !isList && (
        <span className="pills" role="group" aria-label="State">
          {inWords.map(([state, word]) => <button key={state} type="button" className="pills__one t-meta" aria-pressed={state === now} onClick={() => chooseState(state)}>{word}</button>)}
        </span>
      )}
      <button type="button" className="tools__more t-meta" aria-expanded={isMore} onClick={() => setMore(!isMore)}>Speed, ground, width <span className="chevron" aria-hidden="true" /></button>
      {isMore && (
        <div className="tools__all">
          {ways.length > 1 && <span className="choices"><span className="choices__label t-meta">Movement</span><Pick options={ways.map((one) => [one, saidWay(one)])} value={way} onChoose={play} none="choose one" aria-label="Movement" /></span>}
          <Choices label="Speed" options={SPEED_WORDS} value={speed} onChoose={(one) => say('speed', one, '1')}>
            {way && speed !== BY_HAND && <Check label="over and over" on={look.isOver} onTurn={(on) => say('over', on ? '1' : null, null)} />}
          </Choices>
          {speed === BY_HAND && <Through at={look.at} tell={tell} />}
          {grounds.length > 1 && <Choices label="Ground" options={grounds.map((one) => [one, GROUNDS[one]?.label ?? 'all'])} value={look.on ?? look.groundOf(look.shown[0])} onChoose={(one) => write({ on: one })} />}
          <Choices label="Width" options={WIDTHS} value={look.room} onChoose={(one) => say('room', one, NO_ROOM)} />
          <Choices label="Colours" options={COLOURS} value={look.theme} onChoose={(one) => say('theme', one, NO_THEME)}>
            <Check label="reduced motion" on={look.isStill} onTurn={(on) => say('motion', on ? '0' : null, null)} />
          </Choices>
        </div>
      )}
    </div>
  );
}

/** Something that is on or off, after a choice. */
const Check = ({ label, on, onTurn }) => (
  <label className="tools__check t-meta">
    <input type="checkbox" checked={on} onChange={(e) => onTurn(e.target.checked)} /> {label}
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
      <span className="through__time playground__quiet">{length ? `${Math.round(now * length)} of ${Math.round(length)} ms` : 'Play a movement first'}</span>
    </label>
  );
}
