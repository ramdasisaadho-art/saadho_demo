import { useRef, useState } from 'react';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { SearchField } from '#sections/Talks/find/SearchField.jsx';
import { useAnswered } from '#sections/Talks/ListOrFound.jsx';
import { SearchOnPaper, useFinds } from './SearchOnPaper.jsx';
import { useArrowKeys } from './useArrowKeys.js';
import './pebble-search.css';

/**
 * The pebble widened into a field, and what is found on the same paper under it (SearchOnPaper). What is written is
 * its own: the page is searched only as one asks for all of it, by Enter or "All 45 talks", and shows them at its top.
 * Where the page is being searched already, its words stand in the field.
 * What it is given: BarPebble.jsx
 */
export function PebbleSearch({ words, given, chosen, fold, onOther }) {
  const { search, saved, subject, first, ways, choose } = given;
  const paper = useRef(null);
  const field = useRef(null);
  const [own, setOwn] = useState(search.q ?? '');
  const asked = own.trim();
  const { answer, answered } = useAnswered(own);
  const [Found, fetchFound] = useFinds(true);
  const one = saved?.on ? saved : subject;
  const showAll = () => {
    if (!asked) return;
    fold('press');
    if (search.q === null) search.open({ atTop: true });
    else window.scrollTo({ top: 0, behavior: 'instant' });
    search.type(own);
  };
  // A subject, a language: its list begins under the header, and the words stay in the field
  const choosing = (change) => chosen(() => choose(change));
  const going = (each) => ({ ...each, link: { ...each.link, onClick: closing(each.link.onClick) } });
  const closing = (press) => (e) => {
    chosen(() => press(e));
    if (e.defaultPrevented) fold(e.detail ? 'focus' : 'key');
  };
  return (
    <div className="pebble-search" ref={paper} onKeyDown={useArrowKeys(paper, field, null)} onSubmit={showAll}>
      <div className="pebble-search__row">
        <SearchField
          ref={field}
          words={words}
          search={{ ...search, q: own, type: setOwn, wake: () => (search.wake(), fetchFound()) }}
          choose={choosing}
          subject={one}
          open
          bare
          onClose={() => fold('key')}
          className="pebble-search__field"
        />
        <BrushLine comes />
      </div>
      <SearchOnPaper
        {...{ words, ways, search, one, asked, answer, Found }}
        first={first.map(going)}
        choose={choosing}
        onAnswer={answered}
        onType={setOwn}
        onAll={showAll}
        onEvery={onOther('subjects')}
      />
    </div>
  );
}
