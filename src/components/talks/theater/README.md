# From any page into the theater

A talk that stands among others, or by itself on a page about something else, has a second way in: straight to where his words run beside the video over
the valley. It is the theater of the talk's own page (`../read/sheet/FlowSheet.jsx`), not another one, and it lies over the page one was on.

- **What one presses:** the small sign beside play (`TheaterSign`), "Go on in the theater" under a video that plays (`UnderFilm`), and
  "Theater" at the foot of an open card (`TheaterAtFoot`). A talk without words to read (`isUnread`) has none.
- **The press** tells the video to play while Safari still counts the gesture (`useTheater.jsx`). The list fetches the shared theater code
  in a quiet moment. His words (`/talks/read/<talk>.json`) and YouTube's player are fetched as a hand comes near.
- **To a moment:** `to(moment)`. A line of what is said holds several sentences, so where the wanted one begins is known only with his words. Until then he
  begins with the line, and goes on to the sentence once the video runs, never back.
- **The way over:** the player can't be moved in the document, it would begin anew. So its box is shown in the browser's top layer from
  where it stands, and a transform takes it (`inTopLayer.js`). The talk's page lifts its own another way; `useEvening.js` takes either. Up, it has `data-lifted`.
- **What is open is the browser's step** (`step.js`): `/talks/<talk>?theater`, over the page, whose address is kept as `under`; with words that were
  searched for, `?theater&t=101&q=bhakti`. ×, Esc and Back are all one step back. A reload or a link that was given opens the talk's page with its
  theater open (`lib/talks/theaterMark.js`).

## Over a page that isn't about the talks

`TalkFilm` (`../TalkFilm.jsx`) is how such a page has a video, and it brings the theater along: `<TalkFilm {...film} line={(way) => <MoreLink … {...way} />} />`, with
`film: { talk, words, features }` as the Seva page's `people.js` reads it. Whoever goes in from there is on that page still, and **always comes back to it**: its step
says `leadsBack` (`step.js`), and `useTheater` is told so by the prop of that name. The list, what a search finds and a talk's page don't say it, for there a talk's
own page is as good a place to end up at.

| From the theater | On the list, and on a talk's page | With `leadsBack` |
|---|---|---|
| ×, Esc, Back, a swipe back | the page as it was | the page as it was |
| after a reload up there: × and Esc | the talk's own page, by day | the page, built anew, with its video where it was (`pageUnder.js`) |
| … and Back | the page, built anew | the same |
| the next talk, at the video's end: ×, Esc | that talk's own page | the page: a step back leads to the theater that was left, and that one goes on back by itself |
| … a next talk with nothing to read | its page | isn't offered |

- What was open on the page is so still, but where it had to be built anew: then it is as one finds it, and only the place is kept. After the next talk that is where the
  browser hasn't kept the page. Not yet so: with a role of the Seva page open, a page built anew goes to the role, whose address it has, and not to the video.
- In its own place a video ends in its picture and leads nowhere; what comes next is shown in the theater alone.
- Something on the page that goes by the address asks `theaterNow()` first: while the theater is open it is the talk's (`sections/Roles/useRoleAddress.js`).

## From the press to the night

One press, and then calm phases. Each begins when the one before has really happened: the player says that it plays, the browser that the picture has
come to its place. `../phases.js` has the two tables of what leads where, one for the video (`../useFilm.js`) and one for the theater
(`../read/sheet/useEvening.js`). What one sees is both together, in one word. It stands on the sheet as `data-phase`, and the light, the ring
and the video's picture follow it.

| `data-phase` | What one sees | What ends it |
|---|---|---|
| `laid` | still the page. The sheet is laid out over it, unseen, and the page is held: what all this takes is over before anything moves | it is drawn |
| `opens` | by day: the video's own picture goes to its place and, if the video was asked to play, grows dark (`FilmDark.jsx`); the painting and the words come up | it is there |
| `still` | by day, complete and at rest: our ring asks for a press | a press |
| `comes` | the picture is dark, and the ring says that the video is on its way. If that is quick, nobody sees this one | it plays; or the browser doesn't let it, or it takes too long: `still` again |
| `plays` | the video comes up out of the dark and his words go along; two seconds after it has come, night falls | a pause, or its end |
| `paused`, `over` | the day comes back | a press |
| `leaves` | the video goes home, and the page comes back; `shut`: it is there | |

Every one of them can be turned round in the middle, by ×, Esc, Back, a pause or another video.

- **Nothing of YouTube's is seen before the video plays.** Its picture stays over the player until then, in a card and on the talk's page too
  (`../film.css`).
- **The sound.** Nobody hears a picture that is still flying. A video that could begin by then is told to all the same, for only now does the press count; but
  without its sound, and it is stopped at its first moment. It goes on from there, and is heard, once the theater has come to rest (`holdBack`).
  As soon as YouTube says it is buffering, the retries stop. If it is still buffering on arrival, only its sound needs to come back.
  One that played already goes on as it is, and nothing is laid over it.
- **Where the browser doesn't let it begin** the theater rests by day, and one press on our ring starts the video. Safari lets one with sound begin only
  within a second of a press, and the first time YouTube's player often comes later than that. So it is made ahead, unseen and silent (`ready`): as a
  hand comes near the way there, and wherever a theater rests. A press then reaches it at once. It can't wait
  until the way is over, or the press would no longer count: so the first time, in Safari, YouTube's page is still at work in our thread on the way.
  The video's picture and the light are carried by the browser itself, and go on evenly meanwhile.
- **YouTube's own button** is seen only where ours can't do it: a press on ours reached the player in vain, or the player never says a word.
- **By its address,** and from one theater to the next at a video's end, nobody has pressed anything on this page yet: it opens in `still`, and nothing is tried.

Who has it: every page with a `TalkFilm`, the cards of the list (`src/sections/Talks/card/useWayOn.jsx`), what a search finds (`src/sections/Talks/found/useWayFound.jsx`),
and the rows that open where they stand, at the end of a talk's page (`../rows/useRowWay.jsx`).
