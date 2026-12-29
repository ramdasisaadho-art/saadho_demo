import { useEffect, useEffectEvent, useRef } from 'react';

/**
 * What lies over the page is one step of the browser's: Back closes it. The address stays the same.
 * close(): closes it, on the page
 * Returns { opened(), leave() }: tell it that it has opened; leave() is what the × and Esc do
 */
export function useBackCloses(close) {
  const isOpen = useRef(false);
  const back = useEffectEvent(() => {
    if (!isOpen.current) return;
    isOpen.current = false;
    close();
    // (Once the browser is done with going back: told so in the midst of it, Safari takes the page to where it once was)
    setTimeout(() => !isOpen.current && (window.history.scrollRestoration = 'auto'), 300);
  });
  useEffect(() => {
    const gone = () => back();
    window.addEventListener('popstate', gone);
    return () => window.removeEventListener('popstate', gone);
  }, []);
  return {
    opened() {
      isOpen.current = true;
      window.history.scrollRestoration = 'manual';
      window.history.pushState({ ...window.history.state, danaOpen: true }, '');
    },
    leave: () => isOpen.current && window.history.back(),
  };
}
