import { useCallback, useRef } from 'react';
import { NearFirst } from './NearFirst.jsx';
import { NearWinter } from './NearWinter.jsx';
import './near.css';

export const theme = 'dusk';

/** They step out onto the paper: the whole Donate page. */
export default function Near({ words, giving }) {
  const { hero, dana, winter, form } = words;
  const first = useRef(null);
  const offer = useCallback(() => {}, []);
  return (
    <main className="near">
      <div className="page-part">
        <NearFirst name={form.heading} slides={hero.slides} note={hero.note} quote={dana.quote} onGift={offer} buttonRef={first} />
      </div>
      {winter && <div className="page-part"><NearWinter words={winter} onGift={offer} /></div>}
    </main>
  );
}
