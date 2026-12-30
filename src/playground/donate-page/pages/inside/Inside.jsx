import { useCallback, useRef, useState } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { InsideForm } from './InsideForm.jsx';
import { InsideOpen } from './InsideOpen.jsx';
import { InsideRoof } from './InsideRoof.jsx';
import './inside.css';

export const theme = 'dusk';

/** "In every gift there is somebody": the whole Donate page. One goes through the thing that is given, and finds who is in it. */
export default function Inside({ words, giving }) {
  const { hero, dana, streams, form, bar } = words;
  const [isOpen, setOpen] = useState(false);
  const sheet = useRef(null);
  const first = useRef(null);
  const barBox = useRef(null);
  const offer = useCallback((button, e) => sheet.current.offer(button, e), []);
  return (
    <main className="inside">
      <div className="page-part"><InsideOpen hero={hero} name={form.heading} power={dana} onGift={offer} firstRef={first} /></div>
      <div className="page-part"><InsideRoof words={streams.groups[1]} /></div>
      <div ref={barBox}>
        <DanaBar bar={bar} onGift={(button) => offer(button, { currentTarget: barBox.current.querySelector('.btn') })} after={first} open={isOpen} />
      </div>
      <InsideForm ref={sheet} words={form} giving={giving} onOpenChange={setOpen} />
    </main>
  );
}
