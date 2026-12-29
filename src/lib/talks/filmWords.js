/** The words of content/site/talks.yaml that a video by itself has to say, with the theater it opens in (components/talks/TalkFilm.jsx). Given what that file holds. */
export const filmWords = ({ card, list, read, sharing, subjects, talk, theater }) => ({
  card: { play: card.play },
  list,
  read,
  sharing,
  subjects: { hi: subjects.hi, en: subjects.en },
  talk: { playFrom: talk.playFrom },
  theater,
});
