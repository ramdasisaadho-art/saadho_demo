import { useRef, useState } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { WashFires } from './WashFires.jsx';
import { WashRiver } from './WashRiver.jsx';
import { WashScenes } from './WashScenes.jsx';
import { WashPower } from './WashPower.jsx';
import { WashStreams } from './WashStreams.jsx';
import { WashMonthly } from './WashMonthly.jsx';
import { WashForm } from './WashForm.jsx';
import './wash.css';

export const theme = 'dusk';

export default function Wash({ words, giving }) {
  const { dana, streams, extra, nitya, fires, bar, form } = words;
  const sheet = useRef(null);
  const first = useRef(null);
  const cause = useRef(null);
  const monthly = useRef(null);
  const last = useRef(null);
  const barBox = useRef(null);
  const [open, setOpen] = useState(false);

  const offer = (button, event) => sheet.current.offer(button.gift, event.currentTarget, event.nativeEvent.pointerType === 'touch');

  return (
    <main className="wash">
      <div className="page-part"><WashRiver opening words={words} actionRef={first} offer={offer} /></div>
      <div className="page-part"><WashScenes key={words.hero.slides.length} words={words} actionRef={cause} offer={offer} /></div>
      <div className="page-part"><WashPower dana={dana} /></div>
      <div className="page-part"><WashStreams streams={streams} extra={extra} /></div>
      <div className="page-part"><WashMonthly nitya={nitya} actionRef={monthly} offer={offer} /></div>
      <div className="page-part"><WashFires fires={fires} /></div>
      <div className="page-part"><WashRiver words={words} actionRef={last} offer={offer} /></div>
      <div ref={barBox}>
        <DanaBar
          bar={bar} after={first} last={[cause, monthly, last]} open={open}
          onGift={(button) => sheet.current.offer(button.gift, barBox.current.querySelector('button'), true)}
        />
      </div>
      <WashForm ref={sheet} form={form} giving={giving} onOpen={setOpen} />
    </main>
  );
}
