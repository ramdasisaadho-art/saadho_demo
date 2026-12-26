import { useRef } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { say } from '#lib/talks/tell.js';
import { SearchField } from '#sections/Talks/find/SearchField.jsx';
import './pebble-field.css';

/**
 * The search in the pebble: one slim field on its paper, the magnifier before it (BarPebble has that) and a × at its
 * end. What is found stands in the page alone. Folded with something written, it is the same field, only as wide as
 * the words: they can be pressed and written on, and the × ends the search.
 * is:       'open', 'says' (folded, with words), or null: it is away
 * onUse():  the keyboard has come into it;  onFold(): Enter, with something written
 * onStop(by): its × or Escape, 'press' or 'key'
 * words, given, toFinds: the words, what the head is given, the way of the keyboard to the first find;  isShort: a phone
 */
export function PebbleField({ is, words, given, isShort, toFinds, onUse, onFold, onStop }) {
  const field = useRef(null);
  const { search, subject, saved, count } = given;
  const written = search.q ?? '';
  const type = (q) => {
    if (search.q === null) search.open({ fromBar: true });
    search.type(q);
  };
  const within = subject || saved?.on;
  const hint = within ? (isShort || !count ? words.search.within : count === 1 ? words.search.withinOne : say(words.search.withinThese, { n: count })) : isShort ? words.search.placeholderShort : words.search.placeholder;
  return (
    <>
      <div
        className="pebble-field"
        inert={!is}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowDown' || !written.trim()) return;
          e.preventDefault();
          toFinds();
        }}
        onSubmit={() => written.trim() && onFold()}
      >
        <SearchField
          ref={field}
          words={words}
          search={{ q: written, type, wake: () => (search.wake(), onUse()) }}
          placeholder={hint}
          bare
          onClose={() => onStop('key')}
          className="pebble-field__field"
        />
      </div>
      <button type="button" className="pebble-field__stop" aria-label={words.search.stop} inert={!is} onClick={(e) => onStop(e.detail ? 'press' : 'key')}>
        <PenIcon name="close" />
      </button>
      {/* How wide the words are (usePebbleShape) */}
      <span className="pebble-field__measure t-body" aria-hidden="true">{written.trim()}</span>
    </>
  );
}
