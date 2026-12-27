/** A piece of a longer sentence says that it goes on: "and so it is," → "and so it is…". */
export const goesOn = (text) => (/[.?!।॥…]["”’)\]]*$/.test(text) ? text : `${text.replace(/[\s,;:—–-]+$/, '')}…`);
