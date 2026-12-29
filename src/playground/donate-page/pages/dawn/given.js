import { rupees } from '../../given/giving.js';

/** What was chosen, in one line: "₹2,500 · Saadho Winter Seva", "₹5,100 each month · Annadanam · 1 year". */
export function givenLine({ amount, cause, monthly, months }, words) {
  const parts = monthly ? [`${rupees(amount)} ${words.amount.monthly}`, cause.name, words.duration.options[months]] : [rupees(amount), cause.name];
  return parts.join(' · ');
}
