import { TalkStill } from '#components/talks/TalkStill.jsx';
import { HushAgain, HushWords } from '#components/talks/next/HushParts.jsx';
import { useHush } from '#components/talks/next/useHush.js';
import '#components/talks/next/hush.css';
import './hush-dawn.css';

/** The words go, and the picture is in its full light. */
const GROWN = { fills: '.hush-dawn__still', looks: { '.hush__words, .hush__again, .hush-dawn__shade': { opacity: 0 } } };

/** After a film: dusk, a ripple, a silence; then it dawns, and the whole place is the next film. As HushMoon. */
export function HushDawn({ next: [next], words, onAgain }) {
  const { root, press, hurry, go } = useHush();
  return (
    <div className="hush" ref={root} data-next data-nav="dark" {...press}>
      <div className="hush__all hush-dawn">
        <span className="hush__dusk" />
        <span className="hush__ripple" />
        <HushAgain words={words} onClick={onAgain} />
        <a className="hush__next" href={next.href} onFocus={hurry} onClick={(e) => go(e, GROWN)}>
          <TalkStill talk={next.talk} soon className="hush-dawn__still" />
          <span className="hush-dawn__shade" />
          <HushWords next={next} words={words} />
        </a>
      </div>
    </div>
  );
}
