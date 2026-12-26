import { useCallback, useEffect, useLayoutEffect } from 'react';
import { showStill } from './asIf.js';
import { GROUNDS } from './grounds.js';
import { ALL } from './look.js';
import { Stage } from './Stage.jsx';
import { begin, setAt, setSpeed } from './time.js';
import { useWay } from './useWay.js';
import './stages.css';

const these = (name, all) => (name === ALL ? all.filter((n) => n !== ALL) : [name]);

/** The piece as it is looked at (look.js): in one state on one ground, or in all of them side by side. */
export function Stages({ piece, look }) {
  const { way, isOver, isStill, speed, at } = look;
  const isStopped = speed === '0';
  useLayoutEffect(() => showStill(isStill), [isStill]);
  useLayoutEffect(() => setAt(at), [at]);
  useLayoutEffect(() => setSpeed(Number(speed)), [speed]);
  const { state: onWay, again } = useWay({ way, isOver, isStopped });

  // What the tools say to it (PiecePlay)
  useEffect(() => {
    const heard = new AbortController();
    const hear = (what, act) => window.addEventListener(`playground:${what}`, (e) => act(e.detail), { signal: heard.signal });
    hear('again', again);
    hear('begin', begin);
    hear('at', setAt);
    return () => heard.abort();
  }, [again]);

  // What a press on the piece itself asks for: the page that has the tools hears it (PiecePlay). On a way
  // it is the way that says where it goes, and a piece that tells where it has come asks for nothing
  const go = useCallback((state) => {
    if (!way?.split('.').includes(state)) window.parent.dispatchEvent(new CustomEvent('playground:go', { detail: state }));
  }, [way]);

  const versions = look.shown;
  const grounds = these(look.on, look.grounds);
  const states = onWay ? [onWay] : these(look.state, look.states);
  return (
    <div
      className="stages"
      data-wide={piece.wide}
      data-rows={(!piece.wide && states.length > 1 && versions.length * grounds.length > 1) || undefined}
      data-pair={(piece.wide === 'page' && versions.length === 2 && states.length * grounds.length === 1) || undefined}
      style={{ '--states': states.length }}
    >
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
