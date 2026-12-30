import { useCallback, useRef, useState } from 'react';
import { InsideOpen } from './InsideOpen.jsx';
import { InsideRoof } from './InsideRoof.jsx';
import './inside.css';

export const theme = 'dusk';

/** "In every gift there is somebody": the whole Donate page. One goes through the thing that is given, and finds who is in it. */
export default function Inside({ words, giving }) {
  const { hero, dana, streams, form } = words;
  const first = useRef(null);
  const offer = useCallback(() => {}, []);
  return (
    <main className="inside">
      <div className="page-part"><InsideOpen hero={hero} name={form.heading} power={dana} onGift={offer} firstRef={first} /></div>
      <div className="page-part"><InsideRoof words={streams.groups[1]} /></div>
    </main>
  );
}
