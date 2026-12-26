const KEYS = { ArrowDown: ['row', 1], ArrowUp: ['row', -1], ArrowRight: ['link', 1], ArrowLeft: ['link', -1] };

/** onKeyDown of a list whose rows each hold some links: up and down go to the first of the next row, right and
    left through them all as they are read. Tab does as ever. */
export function moveByArrows(e) {
  const [step, by] = KEYS[e.key] ?? [];
  const at = e.target.closest('a');
  if (!step || !at || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const links = [...e.currentTarget.querySelectorAll('a[href]')];
  const firsts = [...e.currentTarget.children].map((row) => row.querySelector('a[href]')).filter(Boolean);
  const row = firsts.findLastIndex((first) => first === at || first.compareDocumentPosition(at) & Node.DOCUMENT_POSITION_FOLLOWING);
  const to = step === 'link' ? links[links.indexOf(at) + by] : firsts[row + by];
  to?.focus();
}
