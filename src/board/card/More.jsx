import { write } from '../../playground/tools/address.js';
import { Choices, Pick } from '../../playground/tools/Choices.jsx';
import { GROUNDS } from '../../playground/tools/grounds.js';
import { ALL } from '../../playground/tools/look.js';

const SPEEDS = [['1', 'as it is'], ['0.25', 'slowly'], ['0.1', 'very slowly']];
/** How a state is said, where its name is short for something. */
const SAID = { near: 'pointer on it' };
/** More than this aren't told side by side. */
const FEW = 4;

const allOf = (names) => names.filter((name) => name !== ALL);

/** What else a version can be looked at in: its states, what it lies on, and how fast it moves. on: what it lies on now */
export function More({ look: { states, grounds, state, way, speed }, on }) {
  const all = allOf(states).map((one) => [one, SAID[one] ?? one]);
  const State = all.length > FEW ? Pick : Choices;
  const lies = allOf(grounds).map((one) => [one, GROUNDS[one].label.replace('film', 'video')]);
  return (
    <div className="about-version__all">
      {all.length > 1 && <State label="Shown" options={all} value={way ? way.split('.')[1] : state} onChoose={(one) => write({ state: one, way: null })} />}
      {lies.length > 1 && <Choices label="Lies on" options={lies} value={on} onChoose={(one) => write({ on: one })} />}
      <Choices label="Moves" options={SPEEDS} value={speed} onChoose={(one) => write({ speed: one === '1' ? null : one })} />
    </div>
  );
}
