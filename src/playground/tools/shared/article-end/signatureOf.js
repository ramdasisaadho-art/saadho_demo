/** An article's last words, out of its finished page: { blessing, name }, or nothing. They are not in the text, but at the page's end, whichever that is (components/articles/look/ends.js). */
export function signatureOf(page) {
  const said = (part) => page.querySelector(`[data-said="${part}"]`)?.textContent.trim() || undefined;
  const [blessing, name] = [said('blessing'), said('name')];
  return blessing || name ? { blessing, name } : undefined;
}
