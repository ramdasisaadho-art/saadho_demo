import { useCallback, useState } from 'react';

/**
 * The tasks, with the one that is being written on held as it was when the writing began: what an agent changes in it meanwhile
 * waits until the words are sent, put away, or it is asked for.
 * hold(name, isWriting); isHeld: something has changed under it; showChanged(): shows that
 */
export function useHeld(tasks) {
  const [held, setHeld] = useState(null);
  const now = held && tasks?.find(({ name }) => name === held.name);
  // Its file has gone from under the words: it stays until they are sent, and what comes of that is said then
  const withHeld = () => (now ? tasks.map((task) => (task === now ? held : task)) : [...tasks, held]);
  const hold = useCallback((task, isWriting) => setHeld((was) => {
    if (isWriting) return was?.name === task.name ? was : task;
    return was?.name === task.name ? null : was;
  }), []);
  return {
    tasks: held && tasks ? withHeld() : tasks,
    isHeld: Boolean(now) && JSON.stringify(now) !== JSON.stringify(held),
    hold,
    showChanged: () => setHeld(now),
  };
}
