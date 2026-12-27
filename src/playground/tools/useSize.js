import { useLayoutEffect, useState } from 'react';

/** How large an element is inside, { width, height }, as it changes; null before it is known. */
export function useSize(ref) {
  const [size, set] = useState(null);
  useLayoutEffect(() => {
    const watch = new ResizeObserver(() => set({ width: ref.current.clientWidth, height: ref.current.clientHeight }));
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  return size;
}
