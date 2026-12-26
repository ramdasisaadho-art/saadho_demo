import { useId, useRef } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { FullTalk } from '#components/talks/next/FullTalk.jsx';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { cx } from '#lib/cx.js';
import { langOf, lengthInWords } from '#lib/talks/tell.js';
import { faceOf } from './faceOf.js';
import { TalkPlace } from './TalkPlace.jsx';
import { useArrivalOnce } from './useArrivalOnce.js';
import './next-onward.css';

/** The film melts only where his face is about the middle: further out there are two people, or lettering, to lose. */
const canMelt = (talk) => faceOf(talk) >= 0.46 && faceOf(talk) <= 0.66;

/**
 * What comes after a talk: one film, large, and the one reason why. A line of the brush is drawn, then the film comes up
 * out of the paper. Of a talk that was cut from a longer one, that line is the full talk, and one sees where in it one
 * is. The other two are titles. Given: components/talks/next/README.md
 * look: how the film stands: it `melts` into the paper beside its words, where it can, `beside` them whole, or `over` the
 *       column's whole width with its words in the dusk at its foot
 */
export function NextOnward({ talk, next: [one, ...others], fullTalk, words, look = 'melts' }) {
  const name = useId();
  const root = useRef(null);
  const { arrived, still } = useArrivalOnce(root);
  const long = (of) => lengthInWords(of.seconds, words.list);
  return (
    <section className={cx('next-onward', `next-onward--${look === 'melts' && !canMelt(one.talk) ? 'beside' : look}`, arrived && 'is-here')} data-arrived={still ? 'still' : undefined} aria-labelledby={name} ref={root}>
      <h2 className="visually-hidden" id={name}>{words.talk.next}</h2>
      <div className="next-onward__head">
        <TalkPlace talk={talk} next={one.talk} fullTalk={fullTalk} words={words} drawn={arrived} />
        <FullTalk className="next-onward__full" fullTalk={fullTalk} words={words} />
      </div>
      <a className="next-onward__one" href={one.href} data-next>
        <span className="next-onward__film" data-becomes-film>
          <TalkStill talk={one.talk} />
        </span>
        <span className="next-onward__words">
          {one.reason && <span className="next-onward__why t-body-s">{one.reason}</span>}
          <span className="next-onward__title t-title-s" lang={langOf(one.talk.title)}>{one.talk.title}</span>
          <span className="next-onward__long t-meta">
            {long(one.talk)} <ArrowIcon />
          </span>
        </span>
      </a>
      <ul className="next-onward__others">
        {others.map(({ talk: other, href }) => (
          <li key={other.id}>
            <a className="next-onward__other" href={href} data-next>
              <span className="t-statement-s" lang={langOf(other.title)}>{other.title}</span> <span className="next-onward__long t-meta">{long(other)}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
