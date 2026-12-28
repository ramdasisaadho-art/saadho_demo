import { cx } from '#lib/cx.js';
import { TalkStill } from '../TalkStill.jsx';
import { HushAgain, HushWords } from './HushParts.jsx';
import { useHush } from './useHush.js';
import './hush.css';
import './hush-dawn.css';

/** Pressed, the words go, and the picture is in its full light. */
const GROWN = { fills: '.hush-dawn__still', looks: { '.hush__words, .hush__again, .hush-dawn__shade': { opacity: 0 } } };

/**
 * After a film: its picture has gone to dusk, one ripple goes out over it, and is still. Then it dawns, and the whole place is the
 * picture of the next talk, with why it is next, its title and its length. Nothing plays by itself. Every film of the site ends so.
 * With no next talk there is only the evening, and "Play again". Given: README.md (`AtEnd`)
 */
export default function HushDawn({ talk, next, words, onAgain }) {
  const { root, press, link } = useHush(next, GROWN);
  return (
    <div className={cx('hush', !next && 'hush--alone')} ref={root} data-next data-nav="dark" {...press}>
      <div className="hush__all hush-dawn">
        <span className="hush__dusk" />
        <span className="hush__ripple hush-circle" />
        <HushAgain talk={talk} words={words} onClick={onAgain} />
        {next && (
          <a className="hush__next" {...link}>
            <TalkStill talk={next.talk} soon className="hush-dawn__still" />
            <span className="hush-dawn__shade" />
            <HushWords next={next} words={words} />
          </a>
        )}
      </div>
    </div>
  );
}
