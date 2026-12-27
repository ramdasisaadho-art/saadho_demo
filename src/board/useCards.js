import { useMemo } from 'react';
import { usePieces } from '../playground/tools/pieces.js';
import { useTasks } from '../tasks/store.js';
import { cardsOf } from './cards.js';

/** The cards as they are now, null until the tasks are known; and whether the server isn't there just now. */
export function useCards() {
  const pieces = usePieces();
  const { tasks, isAway } = useTasks();
  return { cards: useMemo(() => tasks && cardsOf(pieces, tasks), [pieces, tasks]), isAway };
}
