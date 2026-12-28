import { TalkStill } from '#components/talks/TalkStill.jsx';
import { HushAgain, HushWords } from '#components/talks/next/HushParts.jsx';
import { useHush } from '#components/talks/next/useHush.js';
import '#components/talks/next/hush.css';
import './hush-leaf.css';

const GROWN = { fills: '.hush-leaf__still', looks: { '.hush__words, .hush__again': { opacity: 0 } } };

/** After a film: dusk, a ripple, a silence; then the next film's still beside its words. As HushMoon. */
export function HushLeaf({ talk, next, words, onAgain }) {
  const { root, press, link } = useHush(next, GROWN);
  return (
    <div className="hush" ref={root} data-next data-nav="dark" {...press}>
      <div className="hush__all hush-leaf">
        <span className="hush__dusk" />
        <span className="hush__ripple hush-circle" />
        <HushAgain talk={talk} words={words} onClick={onAgain} />
        <a className="hush__next" {...link}>
          <TalkStill talk={next.talk} soon className="hush-leaf__still" />
          <HushWords next={next} words={words} />
        </a>
      </div>
    </div>
  );
}
