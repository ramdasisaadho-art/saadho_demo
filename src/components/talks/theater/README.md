# From among other talks into the theater

A talk that stands among others has a second way in: straight to where his words run beside the video over the valley. It is the theater of the
talk's own page (`../read/sheet/FlowSheet.jsx`), not another one, and it lies over the page one was on.

- **What one presses:** the small sign beside play (`TheaterSign`), "Go on in the theater" under a video that plays (`UnderFilm`), and
  "Theater" at the foot of an open card (`TheaterAtFoot`). A talk without words to read (`isUnread`) has none.
- **The press** plays the video first, in the press itself, or Safari gives it no sound; everything else may come later (`useTheater.jsx`).
  Its code and his words (`/talks/read/<talk>.json`) are fetched as a hand comes near.
- **To a moment:** `to(moment)`. A line of what is said holds several sentences, so where the wanted one begins is known only with his words. Until then he
  begins with the line, and goes on to the sentence once the video runs, never back.
- **The way over:** the player can't be moved in the document, it would begin anew. So its box is shown in the browser's top layer from
  where it stands, and a transform takes it (`inTopLayer.js`). The talk's page lifts its own another way; `useEvening.js` takes either. Up, it has `data-lifted`.
- **What is open is the browser's step** (`step.js`): `/talks/<talk>?theater`, over the page, whose address is kept as `under`; with words that were
  searched for, `?theater&t=101&q=bhakti`. ×, Esc and Back are all one step back. A reload or a link that was given opens the talk's page with its
  theater open (`lib/talks/theaterMark.js`).

Who has it: the cards of the list (`src/sections/Talks/card/useWayOn.jsx`), what a search finds (`src/sections/Talks/found/useWayFound.jsx`),
and the rows that open where they stand, at the end of a talk's page (`../rows/useRowWay.jsx`).
