import { useCallback, useId, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { PhoneWords } from '#components/talks/PhoneWords.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { useDismiss } from '#lib/hooks.js';
import { Ways } from './Ways.jsx';
import './quiet-ways.css';

/* TODO(component, mid): its button is EveryWord.jsx written again: the same pen of 13px, gap, 44px, inks, `is-set` and
   turned sign (every-word.css, quiet-ways.css); only the turn's time differs. Use <EveryWord isOpen={open} isSet={isSet}>
   with `ref` and `aria-controls` let through. The same button is written by hand in ../bar/SearchOnPaper.jsx
   (`on-paper__narrow`) and in studies/talks/FindPoem, FindLeaf and FindCorner. */
/**
 * The language and the length, seldom wanted, behind one quiet word at the end of the count's line.
 * A press lays them over the list, under the line, as wide as what is around it (the nearest
 * positioned element). Once something is set, that is the word.
 * Before it, the reader's own list, once there is one.
 * words, saved, ways, choose: the head's own (README.md)
 */
export function QuietWays({ words, saved, ways, choose }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const whole = useRef(null);
  const button = useRef(null);
  const close = useCallback(() => {
    // A press elsewhere takes the focus with it; Esc leaves it to the button
    if (whole.current.contains(document.activeElement)) button.current.focus({ preventScroll: true });
    setOpen(false);
  }, []);
  useDismiss(whole, open, close);
  const isSet = ways.some((way) => way.value);
  return (
    <div className="quiet-ways" ref={whole}>
      <SavedWord saved={saved} />
      {ways.length > 0 && (
        <button type="button" className={cx('quiet-ways__open t-body-s', isSet && 'is-set')} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} ref={button}>
          {saidOf(ways, words)}
          <PenIcon name="down" />
        </button>
      )}
      {/* TODO(motion, mid): fault: "Language, length" over the list of /talks: its paper comes by light, but goes in one frame (`hidden`, and the key draws it anew). Let it go by light as well, --dur-quick,
          and only then be hidden: keep it in place, `visibility` and `opacity` in quiet-ways.css, `inert` while it is shut. Then a press halfway turns it round, too. Check Esc, a press elsewhere,
          a second press on the word. */}
      <div className="quiet-ways__all" id={id} hidden={!open}>
        <div className="quiet-ways__rows arrive" key={open}>
          <Ways ways={ways} choose={choose} />
        </div>
      </div>
    </div>
  );
}

/** The way to the reader's own list, once there is one and it isn't on show; a phone says it shorter.
    gives: something else has its room on a phone */
export function SavedWord({ saved, gives }) {
  const { words } = useTalksContext();
  if (!saved || saved.on) return null;
  return (
    <a className={cx('quiet-ways__saved t-body-s', gives && 'quiet-ways__saved--gives')} {...saved.link}>
      <PhoneWords short={words.talk.saved}>{saved.name}</PhoneWords> {saved.count}
    </a>
  );
}

/** What is set of the ways, "In Hindi, under 10 minutes"; while nothing is, what they are, `first` before them. */
export function saidOf(ways, words, first = []) {
  const set = ways.map((way) => way.said).filter(Boolean);
  const text = (set.length ? set : [...first, ...ways.map((way) => words.heads[way.key])]).join(', ');
  return text[0].toUpperCase() + text.slice(1);
}
