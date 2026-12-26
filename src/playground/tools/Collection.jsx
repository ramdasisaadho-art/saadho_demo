import './asIf.js';
import { useEffect, useState } from 'react';
import { BACK } from './back.js';
import { GROUNDS } from './grounds.js';
import { PIECE_NAMES, pieceNamed, titleOf } from './pieces.js';
import { Stage } from './Stage.jsx';
import './collection.css';

/** Every component there is, each living, with its name and the way to its own page. */
export default function Collection() {
  return (
    <main id="main" className="collection">
      <header className="collection__head">
        <h1 className="t-title">Playground</h1>
        <a className="collection__back t-meta" href={BACK}>Back to the site</a>
      </header>
      <ul className="collection__all">
        {PIECE_NAMES.map((name) => <Small key={name} name={name} />)}
      </ul>
    </main>
  );
}

/** One of them, small: as it is at rest, on its own ground; a press on it takes it on, as on its page. */
function Small({ name }) {
  const [piece, setPiece] = useState(null);
  const [state, go] = useState(null);
  const [wrong, setWrong] = useState(null);
  useEffect(() => {
    pieceNamed(name).then(setPiece, (error) => {
      console.error(error);
      setWrong(error.message);
    });
  }, [name]);
  const now = piece && (state ?? Object.keys(piece.states)[0]);
  return (
    <li className="collection__one">
      {piece?.screen && <iframe className="collection__stage" src={`/playground/${name}?tools=0&version=${encodeURIComponent(Object.keys(piece.versions)[0])}`} title={titleOf(name)} loading="lazy" />}
      {piece && !piece.screen && (
        <Stage
          className="collection__stage"
          Draw={Object.values(piece.versions)[0]}
          name={name}
          state={now}
          props={piece.states[now]}
          on={(piece.on ?? Object.keys(GROUNDS))[0]}
          wide={piece.wide}
          go={go}
        />
      )}
      {wrong && <p className="collection__wrong t-meta">{wrong}</p>}
      <a className="collection__name t-body-s" href={`/playground/${name}`}>{titleOf(name)}</a>
    </li>
  );
}
