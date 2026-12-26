import { useCallback, useEffect, useLayoutEffect } from 'react';
import { showStill } from './asIf.js';
import { GROUNDS } from './grounds.js';
import { ALL } from './look.js';
import { Stage } from './Stage.jsx';
import { begin, setAt, setSpeed } from './time.js';
import { useWay } from './useWay.js';
import './stages.css';

const these = (name, all) => (name === ALL ? all.filter((n) => n !== ALL) : [name]);

/** What a press on the piece itself asks for: the page that has the tools hears it (PiecePlay). */
const ask = (state) => window.parent.dispatchEvent(new CustomEvent('playground:go', { detail: state }));

/** The piece as it is looked at (look.js): in one state on one ground, or in all of them side by side. */
export function Stages({ piece, look }) {
  const { way, isOver, isStill, speed, at } = look;
  const isStopped = speed === '0';
  useLayoutEffect(() => showStill(isStill), [isStill]);
  useLayoutEffect(() => setAt(at), [at]);
  useLayoutEffect(() => setSpeed(Number(speed)), [speed]);
  const { state: onWay, again } = useWay({ way, isOver, isStopped });

  useEffect(() => {
    const move = (e) => setAt(e.detail);
    window.addEventListener('playground:again', again);
    window.addEventListener('playground:at', move);
    return () => {
      window.removeEventListener('playground:again', again);
      window.removeEventListener('playground:at', move);
    };
  }, [again]);
  const go = useCallback((state) => {
    begin();
    ask(state);
  }, []);

  const versions = these(look.version, look.versions);
  const grounds = these(look.on, look.grounds);
  const states = onWay ? [onWay] : these(look.state, look.states);
  return (
    <div className="stages" data-wide={piece.wide || undefined}>
      {versions.flatMap((version) =>
        grounds.flatMap((on) =>
          states.map((state) => (
            <Stage
              // The same piece goes from state to state, so its own way there is seen
              key={[version, on, states.length > 1 && state].join()}
              Draw={piece.versions[version]}
              name={version}
              state={state}
              props={piece.states[state]}
              on={on}
              wide={piece.wide}
              label={[versions.length > 1 && version, grounds.length > 1 && GROUNDS[on].label, states.length > 1 && state].filter(Boolean).join(', ')}
              go={go}
            />
          )),
        ),
      )}
    </div>
  );
}
