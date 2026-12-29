import { rupees } from '../../../given/giving.js';

/** What was chosen, in a line: "₹2,500 · Saadho Winter Seva", "₹5,100 each month · Annadanam · 1 year". gift: useGift's `summary` */
export const giftLine = ({ amount, cause, monthly, months }, words) =>
  [
    amount !== null && (monthly ? `${rupees(amount)} ${words.amount.monthly}` : rupees(amount)),
    cause.name,
    monthly && words.duration.options[months],
  ].filter(Boolean).join(' · ');
