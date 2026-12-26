import { TalkStill } from '#components/talks/TalkStill.jsx';
// Where in each still the face is, in % of the way across
import faces from '../talks/faces.json';
import { HushWords, HushAgain } from './HushParts.jsx';
import { useHush } from './useHush.js';
import './hush.css';
import './hush-moon.css';

/** Pressed, its circle opens to the corners of the place. His face stays in the middle of it, and comes closer on the way:
 *  a picture no larger than its place would show its straight edge in the circle. */
const GROWN = {
  fills: '.hush-moon__picture',
  about: '.hush-moon__rim',
  closer: { 0.2: 1.2, 0.9: 1.14 },
  looks: {
    '.hush-moon__window': { clipPath: 'circle(71% at 50% 50%)' },
    '.hush__words, .hush__again, .hush-moon__rim': { opacity: 0 },
  },
};

/**
 * After a film: its picture has gone to dusk, one ripple goes out over it, and is still. Where the drop fell the next
 * film comes up, round, like a moon. Nothing plays by itself. It lies over the film's still, in its place, once the player
 * is gone. Given: components/talks/next/README.md (`AtEnd`)
 */
export function HushMoon({ next: [next], words, onAgain }) {
  const { root, press, hurry, go } = useHush();
  return (
    <div className="hush" ref={root} data-next data-nav="dark" {...press}>
      <div className="hush__all hush-moon" style={{ '--face': (faces[next.talk.id] ?? 50) / 100 }}>
        <span className="hush__dusk" />
        <span className="hush__ripple" />
        <span className="hush-moon__rim" />
        <HushAgain words={words} onClick={onAgain} />
        <a className="hush__next" href={next.href} onFocus={hurry} onClick={(e) => go(e, GROWN)}>
          <span className="hush-moon__window">
            <span className="hush-moon__picture" data-becomes-film>
              <TalkStill talk={next.talk} soon />
            </span>
          </span>
          <HushWords next={next} words={words} />
        </a>
      </div>
    </div>
  );
}
