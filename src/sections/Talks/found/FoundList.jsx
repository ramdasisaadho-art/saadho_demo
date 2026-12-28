import { useRef } from 'react';
import { MoreLink } from '#components/MoreLink.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { KINDS } from '#lib/talks/places.js';
import { Ways } from '#sections/parts/list/find/Ways.jsx';
import { useListGrown } from '#sections/parts/list/more/useListGrown.js';
import { FoundGroup } from '#sections/parts/list/found/FoundGroup.jsx';

/** How many "Show more talks" adds. */
const MORE = 12;

/**
 * What stands round the talks found, however each of them is drawn (children): over them a row of words that tells how
 * many there are of each kind of place, and shows only those; under them the way to more.
 * className: the list's;  quotes: what is said is quoted in it, so that it may be misheard is told
 * The rest is what every design of what is found is given: README.md
 */
export function FoundList({ answer, most, showMore, choose, className, quotes, children }) {
  const { words } = useTalksContext();
  const { counts, total } = answer;
  const kinds = KINDS.filter((one) => counts[one]);
  const isSaid = answer.kind === 'said' || kinds.join() === 'said';
  const list = useRef(null);
  const { older: more } = useListGrown(list, answer.list.length);
  return (
    <FoundGroup name={words.search.items} count={kinds.length > 1 ? undefined : counts.all}>
      {kinds.length > 1 && (
        <div className="found__kinds">
          <Ways
            quiet
            ways={[{ key: 'place', name: words.found.only, value: answer.kind, options: [{ value: null, label: words.found.all, count: counts.all }, ...kinds.map((one) => ({ value: one, label: words.found.kinds[one], count: counts[one] }))] }]}
            choose={choose}
          />
        </div>
      )}
      {isSaid && <p className="found__note t-meta">{words.search.saidNote}</p>}
      <div ref={list}>
        <TalkList className={className}>{children}</TalkList>
      </div>
      {!isSaid && quotes && <p className="found__note t-meta">{words.search.saidNote}</p>}
      {answer.list.length < total && (
        <MoreLink
          className="found__all"
          label={words.list.more}
          onClick={() => {
            more();
            showMore(most + MORE);
          }}
        />
      )}
    </FoundGroup>
  );
}
