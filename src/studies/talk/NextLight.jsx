import { useId, useRef } from 'react';
import { FullTalk } from '#components/talks/next/FullTalk.jsx';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { cx } from '#lib/cx.js';
import { langOf, lengthInWords } from '#lib/talks/tell.js';
import { faceOf } from './faceOf.js';
import { useArrivalOnce } from './useArrivalOnce.js';
import { useLit } from './useLit.js';
import './next-light.css';

/** The reasons that say more than a subject: they can be read before the window is touched. */
const SAID_AT_REST = ['goesOn', 'later'];

/**
 * What comes after a talk, as three tall windows of film side by side. The one that is touched, or that the keyboard
 * is on, opens to the whole picture; the others step back into the dusk. On a phone they stand one under the other,
 * and the one in the middle of the screen has the light. Why it is there and how long it is are told in the light. Given: components/talks/next/README.md
 * within: the words stand in the windows' dusk, at their foot, in place of under them
 * first:  the first is open from the start
 */
export function NextLight({ next, fullTalk, words, within = false, first = false }) {
  const name = useId();
  const row = useRef(null);
  const { arrived, still } = useArrivalOnce(row);
  const { lit, touch, leave } = useLit(row, first ? 0 : null);
  const some = lit !== null;
  return (
    <section className={cx('next-light', within && 'next-light--within')} aria-labelledby={name}>
      <h2 className="next-light__name t-label" id={name}>{words.talk.next}</h2>
      <div className="next-light__room">
        <ul className={cx('next-light__row', arrived && 'is-here', some && 'has-lit')} data-arrived={still ? 'still' : undefined} ref={row} onPointerLeave={leave} onBlur={leave}>
          {next.map(({ talk, kind, reason, href }, i) => (
            <li key={talk.id} style={{ '--i': i, '--face': faceOf(talk), '--past': some && i > lit ? 1 : 0 }}>
              <a className={cx('next-light__one', i === lit && 'is-lit')} href={href} data-next onPointerEnter={(e) => e.pointerType === 'mouse' && touch(i)} onFocus={() => touch(i)}>
                <span className="next-light__window" data-becomes-film>
                  <TalkStill talk={talk} />
                  <span className={cx('next-light__foot t-meta', SAID_AT_REST.includes(kind) && 'next-light__foot--stays')}>
                    {!within && <span className="next-light__why">{reason}</span>}{' '}
                    <span className="next-light__long">{lengthInWords(talk.seconds, words.list)}</span>
                  </span>
                </span>
                <span className="next-light__words">
                  {within && reason && <span className="t-meta">{reason}</span>}
                  <span className="next-light__title t-statement-s" lang={langOf(talk.title)}>{talk.title}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <FullTalk className="next-light__full" fullTalk={fullTalk} words={words} />
    </section>
  );
}
