import { TalkStill } from '#components/talks/TalkStill.jsx';
import { HushAgain, HushWords } from './HushParts.jsx';
import { useHush } from './useHush.js';
import './hush.css';
import './hush-leaf.css';

const GROWN = { fills: '.hush-leaf__still', looks: { '.hush__words, .hush__again': { opacity: 0 } } };

/** After a film: dusk, a ripple, a silence; then the next film's still beside its words. As HushMoon. */
export function HushLeaf({ next, onAgain }) {
  const { root, press, hurry, go } = useHush();
  return (
    <div className="hush" ref={root} data-next data-nav="dark" {...press}>
      <div className="hush__all hush-leaf">
        <span className="hush__dusk" />
        <span className="hush__ripple" />
        <a className="hush__next" href={next.href} onFocus={hurry} onClick={(e) => go(e, GROWN)}>
          <TalkStill talk={next.talk} soon className="hush-leaf__still" />
          <HushWords next={next} />
        </a>
        <HushAgain onClick={onAgain} />
      </div>
    </div>
  );
}
