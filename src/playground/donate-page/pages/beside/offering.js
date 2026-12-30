import { rupees } from '../../given/giving.js';
import { DRAFTS } from './drafts.js';

/** The names of what one can give to, as the page's photographs have them, where they have one ("Sacred Annadanam"). */
export function namesOf({ hero }, { causes }) {
  return Object.fromEntries(causes.map(({ key, name }) => [key, hero.slides.find((slide) => slide.key === key)?.title ?? name]));
}

/** "₹2,500, once", or "₹2,100 each month"; nothing without an amount. */
export function amountLine({ amount, monthly }, form) {
  if (!amount) return '';
  return monthly ? `${rupees(amount)} ${form.amount.monthly}` : `${rupees(amount)}, ${DRAFTS.once}`;
}

/** "₹2,500 for Annadanam, once", or "₹2,100 each month for Annadanam, for 1 year". */
export function offeringLine({ cause, amount, monthly, months }, form) {
  if (!amount) return cause.name;
  return monthly
    ? `${rupees(amount)} ${form.amount.monthly} for ${cause.within}, ${DRAFTS.during.replace('{duration}', form.duration.options[months])}`
    : `${rupees(amount)} for ${cause.within}, ${DRAFTS.once}`;
}
