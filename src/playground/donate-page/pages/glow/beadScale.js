/*
  The line the bead runs on: the amounts of the tab stand on it at even distances, and between two of them it goes in steps of ₹100.
  A place on it is 0 (the first amount) to 1 (the last).
*/

export const STEP = 100;
/** So near to one of the amounts, a drawn bead comes to rest at it. */
const REST = 0.03;

export const placeOf = (i, amounts) => i / (amounts.length - 1);

/** Where an amount lies; one that is less than the first or more than the last lies at that end. */
export function toPlace(amount, amounts) {
  const last = amounts.length - 1;
  if (amount <= amounts[0]) return 0;
  if (amount >= amounts[last]) return 1;
  const i = amounts.findIndex((_, k) => amount < amounts[k + 1]);
  return placeOf(i + (amount - amounts[i]) / (amounts[i + 1] - amounts[i]), amounts);
}

/** The amount at a place, in whole steps; near one of the amounts, that one. */
export function toAmount(place, amounts) {
  const at = place * (amounts.length - 1);
  const near = Math.round(at);
  if (Math.abs(placeOf(near, amounts) - place) < REST) return amounts[near];
  const i = Math.min(Math.floor(at), amounts.length - 2);
  return Math.round((amounts[i] + (at - i) * (amounts[i + 1] - amounts[i])) / STEP) * STEP;
}
