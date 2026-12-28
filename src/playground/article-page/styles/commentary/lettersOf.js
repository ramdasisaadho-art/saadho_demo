/** How many letters words in markup have, without the signs that stand over and under them in Hindi. */
export const lettersOf = (html) => html.replace(/<[^>]*>|\p{M}/gu, '').length;
