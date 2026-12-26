/* The way back to the page of the site one came from, kept for this tab as one goes about the
   playground; its front door when none is known. */
const KEY = 'saadho-playground-from';

function from() {
  try {
    const { origin, pathname } = new URL(document.referrer);
    if (origin === window.location.origin && !pathname.startsWith('/playground')) sessionStorage.setItem(KEY, document.referrer);
  } catch {
    // Opened by its address
  }
  try {
    return sessionStorage.getItem(KEY) ?? '/';
  } catch {
    // No storage here
    return '/';
  }
}

export const BACK = from();
