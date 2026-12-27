import { useEffect, useRef, useState } from 'react';
import { leaveWord } from '#studies/showPart.js';
import { NO_THEME, THEMES } from '#studies/themes.js';
import { link, withChanges, write } from './address.js';
import { Choices, Pick } from './Choices.jsx';
import { GROUNDS } from './grounds.js';
import { ALL } from './look.js';
import { isOnSite } from './pieces.js';
import { wordOf } from './places.js';
import { studyOf } from './studied.js';
import './more.css';

const BY_HAND = '0';
const SPEEDS = [['1', 'normal'], ['0.25', '¼'], ['0.1', '¹⁄₁₀'], [BY_HAND, 'by hand']];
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
 * Behind a quiet word: a piece's other states and movements, how fast it moves, what it lies on, and what else is tried for its part. Each
 * writes the address (look.js).
 * tell(what, detail): a word to the frames
 */
export function More({ part, look, address, tell }) {
  const { states, ways, way, state, speed, version, grounds } = look;
  const [isOpen, setOpen] = useState(speed !== '1' || look.isOver);
  const root = useRef(null);
  const turn = () => setOpen(!isOpen);
  useEffect(() => {
    if (isOpen) root.current.scrollIntoView({ block: 'nearest' });
  }, [isOpen]);
  const all = states.filter((one) => one !== ALL);
  const lies = grounds.filter((one) => one !== ALL);
  return (
    <section className="more" ref={root}>
      <button type="button" className="more__door t-meta" aria-expanded={isOpen} onClick={turn}>More about it <span className="chevron" aria-hidden="true" /></button>
      {isOpen && (
        <div className="more__all">
          {all.length > 1 && <Pick label="State" options={all.map((one) => [one, said(one)])} value={way ? null : state} onChoose={(one) => write({ state: one, way: null, over: null })} none="choose one" />}
          {ways.length > 0 && (
            <Pick label="Movement" options={ways.map((one) => [one, saidWay(one)])} value={way} onChoose={(one) => write({ way: one, state: null })} none="choose one" />
          )}
          {ways.length > 0 && (
            <Choices label="Speed" options={SPEEDS} value={speed} onChoose={(one) => say('speed', one, '1')}>
              {way && speed !== BY_HAND && <Check label="over and over" on={look.isOver} onTurn={(on) => write({ over: on ? '1' : null, way })} />}
            </Choices>
          )}
          {speed === BY_HAND && <Through at={look.at} tell={tell} />}
          {lies.length > 1 && <Choices label="Lies on" options={lies.map((one) => [one, GROUNDS[one].label])} value={look.groundOf(version)} onChoose={(one) => write({ on: one })} />}
          <Choices label="Colours" options={COLOURS} value={look.theme} onChoose={(one) => say('theme', one, NO_THEME)}>
            <Check label="reduced motion" on={look.isStill} onTurn={(on) => say('motion', on ? '0' : null, null)} />
          </Choices>
          <p className="more__links t-meta">
            <a className="playground__link" {...link(withChanges(address, { fill: 1 }))}>Fill the window with it</a>
            <Study part={part} />
          </p>
        </div>
      )}
    </section>
  );
}

/** What else is tried for its part, and what stands on the site where that is none of these. */
function Study({ part }) {
  const { address, more } = studyOf(part);
  return (
    <>
      {address && <a className="playground__link" href={address} onClick={() => leaveWord(address, wordOf(part))}>{more ? `${more} more designs, in its study` : 'Its study'}</a>}
      {part.site && !part.pieces.some(isOnSite) && <span className="playground__quiet">On the site now: {part.site}</span>}
    </>
  );
}

/** Something that is on or off, after a choice. */
const Check = ({ label, on, onTurn }) => (
  <label className="more__check t-meta">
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
      <span className="through__time playground__quiet">{length ? `${Math.round(now * length)} of ${Math.round(length)} ms` : 'Choose a movement first'}</span>
    </label>
  );
}
