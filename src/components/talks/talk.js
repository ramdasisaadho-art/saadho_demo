/** A talk's own page, as a section of its study page (/study/talks/…): the parts of it that can be exchanged,
    each with the design the page has. */
export const talk = {
  name: 'Talk',
  parts: {
    // Its title and what it is about, right under the film (about/README.md)
    about: {
      // One leaf: the title across it, its day and subjects, and what it is about, or, as he speaks, his words; what is pressed at the
      // other edge. On a phone one thing under another
      book: {},
    },
    // How what is said is read: how one comes to it, where it stands, how its words are lit, its tools (read/README.md)
    read: {
      // One sentence at a time in the open sky over the footer's valley
      sky: {},
    },
    // How a video comes up out of its picture in the theater (FilmDark.jsx)
    film: {
      // As in a cinema: the picture goes nearly all dark on its way there, then the video comes
      cinema: {},
    },
    // What lies on the film once it is over, here and wherever a talk's film plays (next/README.md, "At the film's end")
    end: {
      // Its picture at dusk, one ripple, a silence, and the whole picture of the next talk, with its title on it
      dawn: {},
    },
    // What comes after it: which talks, why, and how one goes over to them (next/README.md)
    next: {
      // The three closest, as rows that open where they stand
      opens: {},
    },
  },
};
