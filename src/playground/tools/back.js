import { useEffect, useState } from 'react';

/* Where one came to the playground from, kept for this tab, for the way back. */
const KEY = 'saadho-playground-from';

const from = () => {
  try {
    const { origin, pathname } = new URL(document.referrer);
    if (origin === window.location.origin && !pathname.startsWith('/playground')) sessionStorage.setItem(KEY, document.referrer);
  } catch {
    // Opened by its address
  }
  try {
    return sessionStorage.getItem(KEY) ?? '/';
  } catch {
    return '/';
  }
};

/** The page of the site one came from; its front door when none is known. */
export function useBack() {
  const [back, setBack] = useState('/');
  useEffect(() => setBack(from()), []);
  return back;
}
