# The board

`/board`: the tasks and the live components in one place. Only in `make dev`. It takes the place of `/tasks` and `/playground`
once the owner says so; until then both stay as they are, and the board uses what they have (`src/tasks`, `src/playground/tools`).

What is written here is agreed. Whoever needs it otherwise says so first, since the others build on it.

## Whose is what

| | What | Is given |
|---|---|---|
| `App.jsx` `address.js` `cards.js` `useCards.js` `Still.jsx` `keyboard.js` | the base, shared: not changed by the four | |
| `board/` `gallery/` | **A.** `Board`, `Gallery`; both use `board/Top` and `board/Tile` | `cards`, `place` |
| `card/` | **B.** `CardPage`: screens and versions | `card`, `version`, `back`, `children` |
| `talk/`, `card-file.js`, `src/tasks/server/`, `src/tasks/{store,changes,drafts}.js` | **C.** `Talk`: what was said, and saying something | `card`, `version` |
| `stills.js` | **D.** a command that photographs versions | |

In those files of `src/tasks` one adds, and takes nothing away: `/tasks` uses them too. Nobody imports from another's folder, but for A's two.
What stands in the four folders now is rough on purpose. Everything in it may go, but for the name and the props of the entry component.

## A card

`cardsOf(pieces, tasks)` (`cards.js`) makes them, in the order of the site; `useCards()` keeps them true as files change.

```js
{
  key: 'talk/play-ring',            // its part of the site (playground/tools/places.js); of a task alone 'task/a-new-word'
  name: 'Play and pause ring',      // the part's; of a task alone its title
  about: 'Plays and pauses while …',// one line; '' of a task alone
  page: 'talk',                     // a key of PAGES; null: of no page, so seen under All only
  parts: ['talk/play-ring'],        // all its parts, where a component is on two pages. Filter with isOn(card, page), not with page
  column: 'you',                    // you, making, done, aside: COLUMNS has their names, in order
  changed: '2026-01-01 10:00',      // the newest of its tasks; '' where it has none. Sort with newestFirst
  versions: [{                      // [] of a task alone. What is on the site first, what was not picked last
    id: 'play-button/strings',      // piece/version: how the address, a comment and a small picture name it
    piece: 'play-button',           // the folder; usePieces()[piece] is the rest of it (tab, wide, screen, tile …)
    version: 'strings',             // may hold a space or an apostrophe: encode it in an address
    name: 'Two strings, one drawn aside',
    note: 'The quietest: only lines …',
    standing: { status: 'In a study', address: '/study/…' },   // ON_SITE, NOT_PICKED …, or no status: tried here only (piece.js)
  }],
  tasks: [{ … }],                   // as the server tells them, below. The first is the one to talk about: what waits for the owner
}                                   // before what is being made, done, put away; of two alike the newest
```

- **Column.** An open task decides: `review` is For you, before `progress`, Being made. With none open: Done if a version is on the site, else
  Set aside. Of a card without components: Done, or Set aside once all its tasks are in the archive.
- **A task says what it is about,** `part: talk/play-ring`. Without it, it is a card by itself, and nothing is guessed. Its `area` puts it on a page
  if it is called as that page is ("Talks", "One talk").
- **A mistake** never takes a card away. `task.wrong`: the file can't be read, and `task.title` is then its name. `task.oddPart`: it names a
  part there isn't, all else is there. Both are whole sentences, to be shown.

## Addresses (`address.js`)

```
/board?page=talks                               boardAt({ page, column, whole })
/board?page=talks&column=done                   the column seen where there is room for one
/board?whole=done                               the column that shows all it has
/board/components?page=talks                    componentsAt({ page })
/board/talk/play-ring?version=play-button/ink   cardAt(card.key, id)
/board/task/a-new-word                          a task; of one that has a part, the card of that part
/board/still/play-button/ink                    one small picture alone, to be photographed
```

- `place` is what `placeOf` reads: `{ address, is: 'board', page: 'talks', column: null, whole: null }`.
- **To open a card:** `<a {...opens(card)}>`, or `opens(card, id)` at one of its versions. It is a step for Back.
- **To choose** something where one is (a version, a column): `<a {...chooses(cardAt(card.key, id))}>`. It is no step, so Back leaves the card at once.
- **A card opens where it lies** and becomes its page, and goes back into its place (`board/useOpening.js`; `App` hands it the address). It needs nothing
  of the two but `data-card`, from `opens`, and that the page is in `.board`.
- **Coming back** is done in `App.jsx`: as far down as one was, the keyboard on the card that was open. It works as long as the page scrolls
  and not a column, a card has its height from the beginning, and each is drawn with `opens`. `back` (`{ is, address }`) is that list, for a link.
- What else is chosen on a card (`room`, `state`, `way`) is said as `playground/tools/look.js` has it, with `write()`.

## Small pictures

`<Still piece="play-button" version="strings" />`, wherever one is needed. It is as wide as its place and always 8 to 5, so it has its room before
it comes. It shows the photograph; without one the component itself, small and alive, once it is in the window. `className` for its place.

- A photograph is `tasks/stills/<piece>/<version>.jpg` in the main copy, 480 by 300, so not in git.
- **It is taken of `/board/still/<piece>/<version>`,** the first 480 by 300 of a window of 1280 by 800 (the window's size counts: whole screens are drawn
  in it). It is there once `.close-up__frame[data-ready]` is, then the frame's pictures, and half a second. One that can't be shown has
  `.alone__wrong` or `.stage__wrong` in the frame: keep the old photograph.
- **All versions there are,** asked in that page: `(await import('/src/playground/tools/pieces.js')).PIECES`, each with `versions`; none means one, `own`.
- A new file is seen on every open board by itself.

## What is alive

Tried in Chrome and in Safari's engine, on 37 components:

- **Twelve live frames** on a page are carried, at 60 frames a second, with about 600 MB. The rule stays three, and photographs else: it is the memory.
- **A frame outside the window never becomes ready in Safari's engine:** nothing moves in it, and it keeps its turn (`turns.js`) for four seconds.
  So begin one only once it is in the window.
- **A press can be repeated on the other two screens.** Take the element in the same place (tag and number, from `.stages` down) if it says
  the same, else the one of the same tag and words, by its number among those, else none. Send `pointerover`, `pointerdown`, `mousedown`, `pointerup`, `mouseup`,
  then `click()`. Typing: set the value by the prototype's own setter, then `input`. The pointer: the same `pointerover`, and `data-as="hover"`
  on it and all it stands in (`asIf.js`). Listen for `isTrusted` only, or it goes round.
  - **Not both.** Where a piece tells of the press (`went`), its state goes to all three by the address: then don't repeat that press.
  - Don't repeat what starts a film: it would sound three times. Nor “Copy the link”: only the window with the keyboard may copy.
- **The keyboard** stays with the page, or with the frame that was really pressed (`keyboard.js`). A repeated press takes it from nobody.

## The version on show

`App` reads it from the address and gives it to both: `<CardPage version={v}><Talk version={v} /></CardPage>`, an entry of `card.versions`, or null of a task alone.
`CardPage` chooses another by the address only. `Talk` says to the server which it was, `on: version.id`. `CardPage` puts `children` where it likes, and always
shows them; `Talk` fits any width from 260 on.

## The server (`src/tasks/server`, asked through `src/tasks/store.js`)

It takes `tasks/` of the main copy, from every worktree. **To try anything that writes, work on a copy:**
`cp -R <main copy>/tasks <somewhere>`, then `TASKS_DIR=<somewhere> npx astro dev …`. `tasksFolder(root)` (`folder.js`) is the way to it for a command.

There now:

```
GET  /tasks/api/all                       { hasFolder, tasks: [task] }
GET  /tasks/api/pictures/<file>
GET  /tasks/api/stills                    { stills: { 'play-button/strings': 1798375363000 } }
GET  /tasks/api/stills/<piece>/<version>
POST /tasks/api/change                    { task, to, says } and the others at the top of `change` in files.js; answers { name, hasFolder, tasks }
```

```js
{ name: 'a-quieter-button', isArchived: false, title: 'A quieter button', state: 'review', area: 'Every page', part: 'every/button', oddPart: '',
  changed: '2026-01-01 10:00', words: [tree], links: [{ name, to }], ask: '', answers: [],
  pictures: [{ file, says, stamp, width, height }], feedback: [{ who: 'You', when: '2026-01-01 10:00', words: 'A little darker.' }] }
```

To be made by C, in exactly this form:

```
{ task: 'a-quieter-button', to: 'progress', says: 'A little darker.', on: 'button/tint' }  a comment on a version
{ part: 'every/button', title: 'Button', to: 'progress', says: '…', on: 'button/tint' } a comment on a component without a task: makes its file
{ task: 'a-quieter-button', forgets: 'leaf.jpg' }                                       takes a reference off; its file stays

POST /tasks/api/references?task=a-quieter-button&file=leaf.jpg&says=…    the picture itself as the body, Content-Type image/…, 12 MB at most;
                                                                     ?part=…&title=… in place of task, where there is none. Answers as `change`
GET  /tasks/api/references/<file>
```

```md
part: every/button
references:
  - { file: leaf.jpg, says: "This green" }

### You, 2026-01-01 10:00, on button/tint
```

- `task.references` is as `pictures` is; the files lie in `tasks/references/`. `feedback[].on` is the id, or ''.
- A comment goes to `card.tasks[0]`. One without a task makes one, with the part of `card.key`.
- An older server takes a head with `, on …` for words of the entry before it. So nothing writes one to the owner's files before the main copy has the new `form.js`.
- `changes.js` does the same to the tasks in the page before the files say so: a task made for a part has its `part` there too, or the card jumps.
