import { ONE_COLUMN } from '#lib/breakpoints.js';
import { useMediaQuery } from '#lib/hooks.js';
import { FoundList } from '#sections/Talks/found/FoundList.jsx';
import { FoundTalk } from './FoundTalk.jsx';

/** About how many letters are quoted of a text the words were found in: on a narrow screen three lines. */
const QUOTED = { narrow: 62, wide: 84 };

/** What is found as rows, each with a line that says where. Its props: src/sections/Talks/found/README.md */
export function FindsRows({ talk, ...found }) {
  const { list, asked } = found.answer;
  const quoted = !useMediaQuery(ONE_COLUMN) ? QUOTED.wide : QUOTED.narrow;
  return (
    <FoundList {...found} quotes={list.some(({ places }) => places[0].kind === 'said')}>
      {list.map((hit) => (
        <FoundTalk key={hit.id} hit={hit} talk={talk(hit.id)} asked={asked} most={quoted} />
      ))}
    </FoundList>
  );
}
// One more where they stand in threes
FindsRows.few = (wide) => (wide ? 9 : 8);
