/*
  A subject's own page, on a phone: its bead may lie out of sight, where the row slides. Talks.astro writes this into the
  page just after the row, so it is in sight from the first paint; from then on useInSight.js sees to it.
*/

{
  const row = document.querySelector('.bead-row');
  const lit = row?.querySelector('[data-lit]');
  // The row stands at its start: only what lies beyond its far end is to be brought
  if (lit) row.scrollLeft = lit.offsetLeft + lit.offsetWidth - row.clientWidth + parseFloat(getComputedStyle(row).scrollPaddingInlineStart);
}
