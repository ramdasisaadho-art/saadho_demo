import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { doored } from '#components/talks/read/Doored.jsx';
import { cx } from '#lib/cx.js';
import { WordButton } from '#components/talks/read/sheet/WordButton.jsx';
import { FlameBeside } from './FlameBeside.jsx';
import { Hold, Leave, Other, ReadingSheet, ToNow } from '#components/talks/read/sheet/ReadingSheet.jsx';
import { Sentences } from './Sentences.jsx';
import { useAlong } from './useAlong.js';
import { Valley } from './Valley.jsx';
import { Find } from './Find.jsx';
import { FineRing } from '#studies/talk/FineRing.jsx';
import './read-tide.css';

const lettersOf = (el) => parseFloat(getComputedStyle(el).fontSize);

/**
 * One watches, or one reads, and the room goes over from the one to the other as a tide. Watching, the film is as large as
 * the window lets it be, its own light runs out from it into the valley's sky, and one sentence stands under it. A hand on the words, and
 * the film draws back into the corner, the valley sinks, and his words are the page. "Back to the film" brings it in again.
 */
function TideSheet(given) {
  const { reading, along, room, list } = useAlong(given);
  const { pieces, now, isFinding, isOpen, place } = reading;
  const { text, talk, words, painting, find } = given;
  const small = useRef(null);
  const [wants, setReads] = useState(false);
  const reads = isOpen && (wants || find.isOpen);
  if (wants && !isOpen) setReads(false);

  // The sentence being said goes along from the one room to the other; those round it come by light
  const before = useRef(null);
  const turn = useCallback((to) => {
    const said = list.current?.querySelector('.is-now p');
    before.current = said ? { at: said.getBoundingClientRect(), size: lettersOf(said) } : null;
    setReads(to);
  }, [list]);
  const { put } = along;
  useLayoutEffect(() => {
    if (!isOpen || !before.current) return;
    put(now);
    const said = list.current.querySelector('.is-now p');
    const [{ at: from, size }, to, all] = [before.current, said.getBoundingClientRect(), list.current.getBoundingClientRect()];
    before.current = null;
    if (prefersReducedMotion()) return;
    const origin = `${to.left - all.left}px ${to.top - all.top}px`;
    const way = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${size / lettersOf(said)})`;
    list.current.animate({ transform: [way, 'none'], transformOrigin: [origin, origin] }, { duration: ms('--dur-bloom'), easing: token('--ease-unfold') });
  }, [reads]); // eslint-disable-line react-hooks/exhaustive-deps

  // A hand on the words: one reads
  useEffect(() => {
    if (!isOpen || reads) return;
    const el = room.current;
    const hand = () => turn(true);
    ['wheel', 'touchmove'].forEach((name) => el.addEventListener(name, hand, { passive: true }));
    return () => ['wheel', 'touchmove'].forEach((name) => el.removeEventListener(name, hand));
  }, [isOpen, reads, room, turn]);

  return (
    <ReadingSheet reading={reading} className={cx('read-tide', reads && 'is-read')} other={small} isOther={reads}>
      <div className="read-tide__light">
        <img src={`/talks/stills/${talk.id}.avif`} alt="" decoding="async" />
      </div>
      <Valley painting={painting} className="read-tide__valley" />
      <div className="read-tide__film" ref={place} />
      <div className="read-tide__small" ref={small} />
      <div className="read-tide__tools reading__hand">
        <Hold reading={reading} Face={FineRing} className="read-tide__hold" />
        {!find.isOpen && (
          <WordButton
            onClick={() => {
              along.back();
              turn(!reads);
            }}
          >
            {reads ? words.toFilm : words.readOn}
          </WordButton>
        )}
        <Find reading={reading} />
        {!find.isOpen && <Other reading={reading} />}
      </div>
      <Leave reading={reading} className="read-tide__leave reading__hand" />
      <div className="read-tide__room no-bar" ref={room} data-said-room>
        {pieces && (
          <Sentences key={text.language} ref={list} reading={reading} isFull={along.isFree || isFinding} onReach={along.reach}>
            <FlameBeside now={now} />
          </Sentences>
        )}
      </div>
      {along.isAway && <ToNow reading={reading} onBack={along.back} className="read-tide__to-now" />}
    </ReadingSheet>
  );
}

export const ReadTide = doored(TideSheet);
