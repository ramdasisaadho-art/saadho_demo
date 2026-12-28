import { useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { SearchField } from '#sections/parts/list/find/SearchField.jsx';
import './search-line.css';

/**
 * A line that is searched in: what stands in it (a title) gives way to the field, and comes back. The
 * magnifier at its right end goes to the left end and draws the brush's line behind it; over what it passes
 * the title goes and the words of the field come. Where it stood is the ×. All of it is there all the time,
 * so a press halfway turns it from where it is.
 * large:    another way: what is looked for is written where the title stood, in its letters. The line is drawn
 *           from under the title on, and the magnifier goes by light
 * children: what stands in it;  finding: it is being searched in
 * subject:  what the search stays in, told in the field once the head no longer tells it
 * onOpen:   the press on the magnifier (useSeek);  ref: the input
 * stroke:   a ref to the line. Large, it is the head's to bring: it comes from under a word (useStroke)
 * words, search, choose: the head's own (src/sections/parts/list/find/README.md)
 * It is as wide as what it stands in, and its way is measured by that.
 */
export function SearchLine({ words, search, choose, subject, finding, large, onOpen, className, children, stroke, ref }) {
  // What was typed goes with the field, not before it
  const [last, setLast] = useState('');
  if (finding && last !== search.q) setLast(search.q);
  return (
    <div className={cx('search-line', finding && 'is-open', large && 'search-line--large', className)}>
      <div className="search-line__stands" inert={finding}>{children}</div>
      <div className="search-line__field" inert={!finding}>
        <SearchField
          ref={ref}
          {...{ words, choose }}
          search={{ ...search, q: finding ? search.q : last }}
          subject={search.finds ? subject : null}
          placeholder={subject ? words.search.within : undefined}
          open={finding}
          bare
          large={large}
          onClose={search.close}
        />
      </div>
      <span className="search-line__stroke" ref={stroke} />
      <button
        type="button"
        className="search-line__press t-body-s"
        data-search
        aria-label={finding ? words.search.stop : words.search.open}
        onPointerDown={search.wake}
        onClick={finding ? search.close : onOpen}
      >
        <span className="search-line__said">{words.search.open}</span>
        <span className="search-line__signs">
          <span className="search-line__glass">
            <PenIcon name="search" />
          </span>
          <span className="search-line__stop">
            <PenIcon name="close" />
          </span>
        </span>
      </button>
    </div>
  );
}
