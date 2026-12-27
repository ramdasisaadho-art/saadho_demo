import { useCallback, useEffect, useRef, useState } from 'react';
import { afterTransitions } from '#lib/motion.js';
import { CloseUp } from '../../playground/tools/CloseUp.jsx';
import { frames } from '../../playground/tools/time.js';
import { FIRST } from '../../playground/tools/turns.js';
import { chooses } from '../address.js';
import { LastPicture } from './LastPicture.jsx';
import { CLOSE } from './look.js';
import { Screens } from './Screens.jsx';

/** So long a component may take to come (ms); then it is said that it doesn't. */
const AT_MOST = 15000;
/** How soon after a change it is seen whether it went well (ms). */
const DRAWN = 500;
const WRONG = '.alone__wrong, .stage__wrong';

/** When a hand was last in a window; and how long after it something still comes of it (ms): a sheet tells once it has folded. */
const hands = new WeakMap();
const COMES = 3000;
const noteHand = (win) => ['pointerdown', 'keydown'].forEach((act) => win.document.addEventListener(act, ({ isTrusted }) => isTrusted && hands.set(win, performance.now()), true));
const hadHand = (win) => performance.now() - (hands.get(win) ?? -COMES) < COMES;

/**
 * One component, in its frames, close up or on screens. Another of its versions comes in the same frames: they fade, change, and come back.
 * id: useLayers' name of it;  isOn: it is seen;  isLeaving: another has come in its place;  onReady(id): it has been measured, and can be seen
 */
export function Layer({ id, piece, version, look, address, size, high, stage, hrefOf, isOn, isLeaving, onReady: onCome, onHear }) {
  const root = useRef(null);
  const onReady = useCallback(() => onCome(id), [onCome, id]);
  // While it changes it stays as it was
  const [shown, setShown] = useState(version);
  const isChanging = shown !== version;
  const kept = useRef(null);
  if (!isChanging) kept.current = { version, look };
  useEffect(() => {
    if (!isChanging) return undefined;
    let isOver = false;
    frames(1).then(() => afterTransitions(root.current)).then(() => isOver || setShown(version));
    return () => {
      isOver = true;
    };
  }, [isChanging, version]);
  const now = kept.current;

  // What went wrong stands where the component would be, in the window it is drawn in
  const windows = useRef(new Set());
  const [wrong, setWrong] = useState(null);
  const lookFor = useCallback(() => setWrong([...windows.current].some((win) => win.document.querySelector(WRONG)) ? shown : null), [shown]);
  useEffect(() => {
    const drawn = setTimeout(lookFor, DRAWN);
    return () => clearTimeout(drawn);
  }, [lookFor]);
  useEffect(() => {
    if (isOn) return undefined;
    const late = setTimeout(() => {
      setWrong(shown);
      onReady();
    }, AT_MOST);
    return () => clearTimeout(late);
  }, [isOn]); // eslint-disable-line react-hooks/exhaustive-deps
  const hear = (what, detail) => {
    if (what === 'ready') {
      windows.current.add(detail.from);
      noteHand(detail.from);
      // A bar would take of its width
      detail.from.document.documentElement.style.scrollbarWidth = 'none';
      lookFor();
    }
    // One that is led by its state may tell of that too, later than it was asked: only a hand takes all of them with it
    if (what === 'went' && !hadHand(detail.from)) return;
    onHear?.(what, detail);
  };

  const isWrong = wrong === shown;
  const own = { piece, ...now, join: stage.join, rank: FIRST, onHear: hear };
  return (
    <div className="layer" ref={root} data-on={isOn || undefined} data-changing={isChanging || undefined} data-wrong={isWrong || undefined} inert={isLeaving || !isOn}>
      {isWrong && <LastPicture piece={piece.name} version={shown} />}
      {look.view === CLOSE
        ? <CloseUp {...own} address={address} to={chooses} onShape={onReady} className="layer__close" />
        : <Screens {...own} {...{ size, high, hrefOf }} onSettled={onReady} />}
    </div>
  );
}
