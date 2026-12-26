import { useMemo, useRef } from 'react';

/** In how many places it was found: told in two parts (useFound), a find may have more the second time. */
const sizeOf = ({ places }) => places.reduce((all, { along }) => all + (along?.length ?? 1), 0);

/**
 * An answer whose finds stay the same things while the words asked for do: each time there is more of it, it comes made
 * anew, and what is open or plays in one of them would begin again.
 */
export function useSteady(answer) {
  const kept = useRef({});
  return useMemo(() => {
    if (kept.current.asked !== answer.asked) kept.current = { asked: answer.asked, finds: new Map() };
    const { finds } = kept.current;
    const list = answer.list.map((find) => {
      const was = finds.get(find.id);
      if (was && sizeOf(was) === sizeOf(find)) return was;
      finds.set(find.id, find);
      return find;
    });
    return { ...answer, list };
  }, [answer]);
}
