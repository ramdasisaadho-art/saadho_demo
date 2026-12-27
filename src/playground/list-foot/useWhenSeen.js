import { useEffect, useRef, useState } from 'react';

/**
 * A value as it was when it was last in sight. The foot goes far down as films come over it: what has changed in it
 * changes as one comes to it again, so that one sees it move.
 * ref: what shows it
 */
export function useWhenSeen(ref, value) {
  const [seen, setSeen] = useState(value);
  const now = useRef(value);
  useEffect(() => {
    now.current = value;
    const { top, bottom } = ref.current.getBoundingClientRect();
    if (top < window.innerHeight && bottom > 0) setSeen(value);
  }, [ref, value]);
  useEffect(() => {
    const watch = new IntersectionObserver(([{ isIntersecting }]) => isIntersecting && setSeen(now.current), { threshold: 0.6 });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  return seen;
}
