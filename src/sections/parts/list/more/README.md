# The way through the list: what a design is given

The part `more` of the section (`<Talks more="button" />`) is the list with its ways on: it draws the talks
where it likes, and what adds more of them or goes to others. Each design is one React component that takes
the props below and nothing else. `MoreRests.jsx` is the one the page has (`more="rests"`): `MoreYears.jsx`, the list as
a book, a chapter for each year, with a foot of its own (`rests/`), whose name opens the next talks at a press; `YearsPanel.jsx`, with its `useReading` and `Turns` from `../bar/`, is what its year's name opens.

**Try another:** a file in `src/studies/talks/`, and a line in `src/studies/designs.js`:

    STUDIES.talks.more = { thread: { More: MoreThread } }

It is then in the Studies panel of `/study/talks`, and `?more=thread` shows it; `?more=years` is `MoreYears.jsx` with
a plain button at its foot, and `?more=button` `studies/talks/MoreButton.jsx`, the page's own before. One that goes to a time says so, `MoreYears.jumps = true`; without it the address's `from` is not heeded and `times` is empty. A bar that opens the
years itself says it for any of them (`Bar.opensYears`, find/README.md): so each design draws what stands over a list that begins further on.

**They wait for a press.** That is so until someone turns on the switch (`BySelfSwitch.jsx`), which this device then remembers
(`src/components/talks/kept.js`). It stands at the foot, where the list goes on at once, as at a press; and last on the paper of years
that opens from the bar (`../bar/PebbleYears.jsx`), which stays open. A design that can do this says so, `MoreRests.comesBySelf = true`:
only then does the bar offer it.

**Then they come by themselves** (`rests/useBySelf.js`): every 200 ms it looks how far under the screen
the foot is, and if that is less than eight screens (five while the page moves) the next talks are put before it, over a year's end too. Whoever gets to
the foot all the same has it open at once. They don't come only while

- the switch is off, or what is found stands there instead of the list;
- a sheet, the phone's menu or the theater lies over the page, or its tab isn't seen;
- what was pressed is still opening, or the page goes by quicker than three screens a second;
- one has gone on past the foot: its beginning is over the screen, or the page's footer fills a third of it;
- the keyboard is on something in the foot, and that is in sight: it would go away from under it.

Each is asked of the page as it is at that moment; nothing is remembered that would have to be taken back. A film that plays or
a pointer over the years are no reasons. So one gets to the footer by End, the scrollbar or a long throw, and
it stays; right above it are the switch, the months and the years, and further up the list goes on. The years and the switch are in the bar too.

**The list has a beginning.** At first that is the newest talk, and "Show more talks" adds older ones. Gone to a
time, the list begins there: a step's worth of talks from it on, older ones added after them and newer ones before
them. So a jump of years loads no more than the page's first sight does. Where it begins is in the address
(`?from=2021`, `?from=2021-03`), a step that Back undoes; what has been added is kept with the step (its
history state), so coming back from a talk finds the same list, at the same place.

| Prop | What it is |
|---|---|
| `draw(items)` | draws them as the cards that are chosen: all of `items`, or a piece of them at a time, in order |
| `items` | those on show, newest first |
| `first`, `end`, `total` | how many of the list stand before the first on show, how many with those on show, and how many it has in all |
| `older()`, `newer()` | adds a step of talks after those on show, or before them; `null` where there are none. The page keeps still, and the keyboard goes to the nearest of what came. `older({ to, bySelf, inSight })`: until so many stand on show, counted as `end` is; nobody pressed for them, so the keyboard stays where it is; and they come in sight all the same, with the motions (`moves`) and the sign (`rested`) of a press |
| `step`, `isComing` | how many a step is (fewer on a phone); that some were asked for which are still being fetched |
| `narrowed` | it isn't the list of all the talks: something is chosen |
| `times` | the list's years, newest first: `[{ key: '2021', count, at, months: [{ key: '2021-12', count, at }] }]`, `at` how many talks stand before its first. Empty while there is nowhere far to go: a list of 24 or fewer, or of one year, and until every talk has come |
| `link(time)` | the way to a time, for an `<a>` as it is: `<a {...link('2021')}>`; `link(null)` to the newest. It opens in a new tab too |
| `goTo(time)` | the same, for a press that is no link |
| `began` | where the reader landed: `{ at, time }`, its place among those on show; `null` where the list begins at its newest. What is drawn breaks there, or newer talks added before it would push it into the other column |
| `all` | the whole list, for what isn't on show yet; until every talk has come, only those on show |
| `rested` | where one pressed to go on, or came to the foot and it opened by itself, each as `end` was then: a design may leave a sign there. Kept with the step, as what was added is |
| `moves` | a ref, for a design with motions of its own: `{ leaves(way), comes(articles, way) }`, set in a layout effect and taken back as it goes. `leaves` is called at the press, or as the foot opens by itself, before the list changes; `comes` once what came stands in its place: `articles`, those that are new. `way`: `'older'`, or `'begin'` at another time, where the list changes two frames later, so that what goes is on its way by then (`useLeap.js`; `isAway` meanwhile) |
| `words` | the page's, in the groups of `content/site/talks.yaml`: `words.list`, `words.more`. New words go in that file, and their names in `src/lib/talks/features.js` |

A time is "2021" or "2021-03"; `timeInWords` (`src/lib/talks/tell.js`) says it.

`MoreYears` takes another foot in place of `MoreFoot`: `<MoreYears {...way} Foot={…} />`, given the same props. What stands
over its chapters is `TimeHead`, a small name and the brush's line, the same for a year as for the month the foot leaves behind
(`rests/RestMarks.jsx`). Its parts are named (`data-becomes`, the head itself `data-head`), so that what stands in a foot can become them. `Foot.Marks`, if it has one, stands in each chapter,
over its talks: `{ items, at, times, rested }`, `at` how many of the list stand before the chapter's. `data-list` is on what holds all of it, the foot too.

**A short list** has `MoreOn` (`MoreRests.jsx`): the same foot without chapters; only the pill has its years.

**Shared:** `MoreFoot`, the button and the count under the list; `NewerItems`, what stands over a list that begins further on;
`piecesOf(talks, began, byYear)`; `MonthName`, a month's short name and its whole one. In `../bar/`: `useMonth({ within, talks })`, the month one
is at, for the small part that shows it, and `useReading(list, count)`, which talk: what asks for that is drawn again with each that goes by.
The bar that stays under the header has room before its search: `createPortal(…, bar)`, `bar` from `useListContext()`;
it is `null` where the head has no such bar. A bar may open the years in a way of its
own (`Bar.Years`, find/README.md). A design that always shows where one is in time says so, `MoreThread.saysTime = true`:
the bar then leaves the year out.
