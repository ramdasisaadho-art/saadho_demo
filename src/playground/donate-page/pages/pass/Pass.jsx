import { useRef } from 'react';
import { PassGifts } from './PassGifts.jsx';
import { PassHero } from './PassHero.jsx';
import { PassSaid } from './PassSaid.jsx';
import { HANDS } from './pictures.js';
import './pass.css';

export const theme = 'dusk';

/**
 * The top of the Donate page: the first screen and "Dāna transforms the one who gives". Hands serve a meal, seen from above. As one scrolls, our paper comes
 * up over the photograph, as any next part of a page does; everything in the photograph goes under it, and only the giving stays: the hands, the pots and the
 * full leaf now lie on the paper, and are the picture of what comes next. Nothing but `position: sticky` moves (or rather: holds) it (pass.css).
 */
export default function Pass({ words: { hero, dana, bar } }) {
  const top = useRef(null);
  return (
    <main className="pass" ref={top}>
      {/* Another list of causes (with the campaign, or without it) begins anew */}
      <PassHero key={hero.slides.length} hero={hero} button={bar.button} top={top} />
      <section className="page-part pass-dana" aria-labelledby="pass-dana-title">
        <div className="pass-dana__first">
          <div className="pass-dana__hold">
            <div className="pass-frame">
              <img className="pass-frame__serving" src={HANDS.src} alt={HANDS.alt} width={HANDS.width} height={HANDS.height} />
            </div>
          </div>
          <PassGifts dana={dana} titleId="pass-dana-title" />
        </div>
        <PassSaid dana={dana} />
      </section>
    </main>
  );
}
