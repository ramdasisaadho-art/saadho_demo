/** A talk's own page, as a section of its study page (/study/talks/…): the parts of it that can be exchanged,
    each with the design the page has. */
export const talk = {
  name: 'Talk',
  parts: {
    // How what is said is read: where it stands, how its words are lit, its tools (read/README.md)
    read: {
      // A paper that opens beside the film, or under it
      panel: {},
    },
    // What comes after it: which talks, why, and how one goes over to them (next/README.md)
    next: {
      // The three closest, as rows
      rows: {},
    },
  },
};
