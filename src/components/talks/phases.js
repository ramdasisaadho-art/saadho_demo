/*
  From a press on play into the night of the theater, and back, in phases. One word says what the film does, another where the theater is. The
  two tables say what leads from one word to the next, and both together are what one sees (phaseOf).
  A phase begins when the one before has really happened: the player says that it plays, the browser that the picture has come to its place.
  Nothing here knows how long anything takes. What a word has no line for changes nothing, so anything may happen at any time, and twice:
  every way can be turned round in the middle.
*/

/**
 * What the film does (useFilm.js):
 *   still    its picture is seen, and our sign to play. The player may be there behind it already, unseen: a press then reaches it at once
 *   comes    it was pressed, and hasn't begun
 *   plays    it plays; also while it needs more of the film before it goes on, or is taken to another sentence
 *   paused   it was stopped
 *   over     it was seen to its end
 * What happens to it: it is `asked` to play; it has `begun`, be it later than one waited for it; `refused`: the browser wants another press for
 * its sound, or it takes too long; `shown` as it is, with its own button, for ours can't reach it; `stopped`; `ended`; `taken` away, as another
 * film begins.
 */
export const FILM = {
  still: { asked: 'comes', begun: 'plays' },
  comes: { begun: 'plays', refused: 'still', stopped: 'still', shown: 'paused', taken: 'still' },
  plays: { stopped: 'paused', ended: 'over', taken: 'still' },
  paused: { begun: 'plays', ended: 'over', taken: 'still' },
  over: { asked: 'comes', taken: 'still' },
};

/** Where the theater is (read/sheet/useEvening.js): there is only the page; all is laid out for the way, unseen, and nothing moves yet; its film is
    on the way up from there; it is there; it goes home. */
export const THEATER = {
  shut: { entered: 'laid' },
  laid: { drawn: 'opens', left: 'leaves' },
  opens: { arrived: 'there', left: 'leaves' },
  there: { left: 'leaves' },
  leaves: { entered: 'opens', home: 'shut' },
};

/** The word that comes after `now` once that has happened. */
export const leads = (table, now, happened) => table[now][happened] ?? now;

/** The sheet lies over the page: about to come there, on its way, or there. */
export const isOpenAt = (theater) => ['laid', 'opens', 'there'].includes(theater);

/** It moves, or is about to: meanwhile no film begins to be heard. */
export const isOnWay = (theater) => ['laid', 'opens', 'leaves'].includes(theater);

/**
 * What one sees, as the theater's sheet has it in data-phase (read/sheet/ReadingSheet.jsx):
 *   laid           still the page, for a moment: the sheet is laid out over it, unseen, so that nothing is left to do as it sets out
 *   opens          by day: the film's picture goes to its place and, if it was asked to play, grows dark; the painting and the words come up.
 *                  A film that could begin by then is held back until it is there: nobody hears a picture that is still flying
 *   still          by day: the ring invites a press
 *   comes          by day: the picture stays dark, and the ring says that the film is on its way
 *   plays          the film comes up out of the dark (FilmDark.jsx) and his words go along; a little after it has come, night falls
 *   paused, over   the day comes back
 *   leaves         the film goes home, and the page comes back;  shut: it is there
 */
export const phaseOf = (theater, film) => (theater === 'there' ? film : theater);
