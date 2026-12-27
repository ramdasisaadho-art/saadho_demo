import { useMemo } from 'react';
import { useAddress, withChanges, write } from '../../playground/tools/address.js';
import { ALL, lookOf } from '../../playground/tools/look.js';
import { OnScreen } from '../../playground/tools/OnScreen.jsx';
import { usePieces } from '../../playground/tools/pieces.js';
import { FIRST } from '../../playground/tools/turns.js';
import { useStage } from '../../playground/tools/useStage.js';
import { chooses } from '../address.js';

/** The version on show, alive on a phone, a tablet and a laptop beside each other; or on the one whose name was pressed. */
export function Screens({ version: { piece: name, version } }) {
  const piece = usePieces()[name];
  const address = useAddress();
  const { join } = useStage();
  const look = useMemo(() => {
    const params = new URLSearchParams(address.split('?')[1]);
    params.set('version', version);
    if (!params.has('room')) params.set('room', ALL);
    return lookOf(params, piece);
  }, [address, piece, version]);
  // A press that a piece tells of takes it to the same state on every screen
  const onHear = (what, { state }) => what === 'went' && write({ state, way: null });
  return (
    <div className="card-page__screens" data-small={piece.wide || piece.screen ? undefined : ''}>
      <OnScreen key={name} rank={FIRST} {...{ piece, version, look, join, onHear, address }} />
      {look.room !== ALL && <a className="playground__link t-meta" {...chooses(withChanges(address, { room: null }))}>All three screens</a>}
    </div>
  );
}
