import { rupees } from '../../../given/giving.js';

/** What is given, in a line: "₹5,100 each month · Annadanam · 1 year". gift: useGift's `summary` */
export const giftLine = ({ amount, cause, monthly, months }, words) =>
  [
    amount !== null && (monthly ? `${rupees(amount)} ${words.amount.monthly}` : rupees(amount)),
    cause.name,
    monthly && words.duration.options[months],
  ].filter(Boolean).join(' · ');
