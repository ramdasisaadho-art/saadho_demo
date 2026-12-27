/* The way back to the page of the site one came from, kept for this tab as one goes about the
   playground, the task board and the board; its front door when none is known. */
const KEY = 'saadho-playground-from';

function from() {
  try {
    const { origin, pathname } = new URL(document.referrer);
    if (origin === window.location.origin && !/^\/(playground|tasks|board)(\/|$)/.test(pathname)) sessionStorage.setItem(KEY, document.referrer);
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
