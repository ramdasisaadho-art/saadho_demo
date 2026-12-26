import { useRef } from 'react';
import { MoreLink } from '#components/MoreLink.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { useMediaQuery } from '#lib/hooks.js';
import { KINDS } from '#lib/talks/places.js';
import { Ways } from '../find/Ways.jsx';
import { useListGrown } from '../more/useListGrown.js';
import { FoundGroup } from './FoundGroup.jsx';
import { FoundTalk } from './FoundTalk.jsx';

/** How many "Show more talks" adds. */
const MORE = 12;
/** About how many letters are quoted of a text the words were found in: on a narrow screen three lines. */
const QUOTED = { narrow: 62, wide: 84 };

/**
 * What is found as rows, each with a line that says where. A row of words over them tells how many there are
 * of each kind of place, and shows only those. Its props: README.md
 */
export function FindsRows({ answer, talk, most, showMore, choose }) {
  const { words } = useTalksContext();
  const { counts, total } = answer;
  const kinds = KINDS.filter((one) => counts[one]);
  const isSaid = answer.kind === 'said' || kinds.join() === 'said';
  const quoted = useMediaQuery('(min-width: 700px)') ? QUOTED.wide : QUOTED.narrow;
  const list = useRef(null);
  const { older: more } = useListGrown(list, answer.list.length);
  return (
    <FoundGroup name={words.search.talks} count={kinds.length > 1 ? undefined : counts.all}>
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
        <TalkList>
          {answer.list.map((hit) => (
            <FoundTalk key={hit.id} hit={hit} talk={talk(hit.id)} asked={answer.asked} most={quoted} />
          ))}
        </TalkList>
      </div>
      {!isSaid && answer.list.some(({ places }) => places[0].kind === 'said') && <p className="found__note t-meta">{words.search.saidNote}</p>}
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
// One more where they stand in threes
FindsRows.few = (wide) => (wide ? 9 : 8);
