import { useId } from 'react';
import { PhoneWords } from '#components/talks/PhoneWords.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { useOpens } from '#lib/hooks.js';
import { EveryWord } from './EveryWord.jsx';
import { Ways } from './Ways.jsx';
import './quiet-ways.css';

/**
 * The language and the length, seldom wanted, behind one quiet word at the end of the count's line.
 * A press lays them over the list, under the line, as wide as what is around it (the nearest
 * positioned element). Once something is set, that is the word.
 * Before it, the reader's own list, once there is one.
 * words, saved, ways, choose: the head's own (README.md)
 */
export function QuietWays({ words, saved, ways, choose }) {
  const { whole, button, isOpen, turn } = useOpens();
  const id = useId();
  return (
    <div className="quiet-ways" ref={whole}>
      <SavedWord saved={saved} />
      {ways.length > 0 && (
        <EveryWord className="quiet-ways__open" isOpen={isOpen} isSet={ways.some((way) => way.value)} aria-controls={id} onClick={turn} ref={button}>
          {saidOf(ways, words)}
        </EveryWord>
      )}
      <div className="quiet-ways__all" id={id} data-open={isOpen || undefined} inert={!isOpen}>
        <div className="quiet-ways__rows">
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
