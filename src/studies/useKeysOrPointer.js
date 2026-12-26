import { useEffect } from 'react';

/** Marks a tool (data-keys) while it is worked by keys: from a key pressed in it until the pointer truly moves. */
export function useKeysOrPointer(ref) {
  useEffect(() => {
    const tool = ref.current;
    // Left out (?studies=0)
    if (!tool) return undefined;
    const heard = new AbortController();
    const mark = (isKeys) => tool.toggleAttribute('data-keys', isKeys);
    tool.addEventListener('keydown', () => mark(true), { capture: true, signal: heard.signal });
    // A page that scrolls under a pointer at rest says "pointermove" too
    document.addEventListener('pointermove', (e) => (e.movementX || e.movementY) && mark(false), { passive: true, signal: heard.signal });
    return () => heard.abort();
  }, [ref]);
}
