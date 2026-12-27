# From the list into the theater

A card of the list has a second way in: straight to where his words run beside the video over the valley. It is the theater of the
talk's own page (`components/talks/read/sheet/FlowSheet.jsx`), not another one.

- **What one presses:** the small sign beside play (`TheaterSign`), "Go on in the theater" under a video that plays (`UnderFilm`), and
  "Theater" at the foot of the open card. `card/useWayOn.jsx` gives a card all three. A talk without words to read (`isUnread`) has none.
- **The press** plays the video first, in the press itself, or Safari gives it no sound; everything else may come later (`useTheater.jsx`).
  Its code and his words (`/talks/read/<talk>.json`) are fetched as a hand comes near.
- **The way over:** the player can't be moved in the document, it would begin anew. So its box is shown in the browser's top layer from
  where it stands, and a transform takes it (`inTopLayer.js`). The talk's page lifts it another way; `useEvening.js` takes either.
- **What is open is the browser's step** (`step.js`): `/talks/<talk>?theater`, over the list, whose address is kept as `under`. ×, Esc and
  Back are all one step back. A reload or a link that was given opens the talk's page with its theater open (`lib/talks/theaterMark.js`).

Not here: the results of a search and the rows of related talks have no such sign.
