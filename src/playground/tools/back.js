/* The way back to the page of the site one came from, kept for this tab as one goes about the
   playground and the task board; its front door when none is known. */
const KEY = 'saadho-playground-from';

function from() {
  try {
    const { origin, pathname } = new URL(document.referrer);
    if (origin === window.location.origin && !/^\/(playground|tasks)(\/|$)/.test(pathname)) sessionStorage.setItem(KEY, document.referrer);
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
