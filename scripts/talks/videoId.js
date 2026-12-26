/* The 11 letters that name a YouTube film, from however someone has it: the address as the browser
   shows it, the short one that Share gives, one of a Short, an embed, a live one, or the letters alone. */

const LETTERS = /^[\w-]{11}$/;
const HOSTS = /^(?:www\.|m\.|music\.)?(?:youtube(?:-nocookie)?\.com|youtu\.be)$/i;

/** The film's 11 letters, or null if the text is not a YouTube address. */
export function youtubeId(text) {
  const given = String(text ?? '').trim();
  if (LETTERS.test(given)) return given;
  let url;
  try {
    url = new URL(/^[a-z]+:\/\//i.test(given) ? given : `https://${given}`);
  } catch {
    return null;
  }
  if (!HOSTS.test(url.hostname)) return null;
  const [first, second] = url.pathname.split('/').filter(Boolean);
  const found = url.hostname.toLowerCase().endsWith('youtu.be') ? first : ['shorts', 'embed', 'live', 'v'].includes(first) ? second : url.searchParams.get('v');
  return LETTERS.test(found ?? '') ? found : null;
}
