/**
 * The arrows go through what stands on a paper, from the field to the first word and on, and back up into the
 * field. A link within a line of text is Tab's. What the arrows choose in themselves (the language, the length) keeps them.
 * paper: a ref to it;  field: the input's
 * open:  what the arrow down does while it is closed, or null
 * Returns what to do with a key.
 */
export function useArrowKeys(paper, field, open) {
  return (e) => {
    const inField = e.target === field.current;
    const step = { ArrowDown: 1, ArrowUp: -1, ...(!inField && { ArrowRight: 1, ArrowLeft: -1 }) }[e.key];
    if (!step || e.target.type === 'radio' || e.altKey || e.metaKey || e.ctrlKey) return;
    if (inField && open) {
      if (step > 0) {
        e.preventDefault();
        open();
      }
      return;
    }
    const all = [...paper.current.querySelectorAll('a, button')].filter((el) => !el.closest('form, p, [inert]') && el.offsetParent);
    const at = inField ? -1 : all.indexOf(e.target);
    if (!inField && at < 0) return;
    const to = at + step < 0 ? field.current : all[at + step];
    e.preventDefault();
    if (at + step >= -1) to?.focus();
  };
}
