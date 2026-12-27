import { useCallback, useRef } from 'react';

/** The frames a piece stands in, one or several: join, for each to say it is there (CloseUp.jsx, OnScreen.jsx), and what is said to all of them. */
export function useStage() {
  const frames = useRef(new Set());
  const join = useCallback((frame) => {
    frames.current.add(frame);
    return () => frames.current.delete(frame);
  }, []);
  const tell = useCallback((what, detail) => frames.current.forEach((frame) => frame.tell(what, detail)), []);
  const anew = useCallback(() => frames.current.forEach((frame) => frame.anew()), []);
  return { join, tell, anew };
}
