import { rupees } from '../../given/giving.js';

/** What was chosen, in a line: "₹2,500 · Annadanam", "₹5,100 each month · Annadanam · 1 year". summary: useGift's;  words: words.form */
export const giftLine = ({ amount, cause, monthly, months }, words) =>
  [`${rupees(amount)}${monthly ? ` ${words.amount.monthly}` : ''}`, cause.name, monthly && words.duration.options[months]].filter(Boolean).join(' · ');
