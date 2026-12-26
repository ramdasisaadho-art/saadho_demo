# What a search finds: what a design is given

The part `found` of the section (`<Talks found="rows" />`) is how the talks a search finds are shown. Each design is
one React component that takes the props below and nothing else. `FindsRows.jsx` is the one the page has. `Found.jsx`
stands around it whatever the design: words to begin with, the subjects found, nothing found, and the way to every
talk where the search stays in one subject.

**Try another:** a file in `src/studies/talks/`, and a line in `src/studies/designs.js`:

    STUDIES.talks.found = { moments: { Finds: FindsMoments } }

`src/studies/talks/found/` holds three of them, `room`, `corner` and `stage`, and what they share with each other and with
the playground's `found-beyond` and `found-in-card`: why a talk is here (`Why`), everything it was found by (`Told`), the
film that begins at a moment (`useFoundFilm`), the row (`FoundRow`). Take from there before writing it again.

## What it is given

| prop | what it is |
| --- | --- |
| `answer` | what was found (`useFound.js`): `list`, the talks to draw, the likeliest first; `total`, how many there are; `counts`, by kind; `led`, how many each kind has when a talk is counted once, where it is found best; `subjects`; `asked`, the words |
| `talk(id)` | a talk, as the rest of the page has it |
| `most`, `showMore(most)` | how many are asked for, and the way to ask for more: a number, or with `byKind` one for each kind, `{ title: 4, said: 6 }` |
| `choose({ place })` | shows only what is found in one kind of place, or all with `null` (`answer.kind` says which it is); not with `byKind` |
| `within` | the name of the subject the search stays in, or `null` |
| `bare` | the head says the subjects found itself, so the design leaves them out |

A talk in `answer.list` is `{ id, places, text }`. `places` are where it was found, the strongest first, each once:
`{ kind, where, marks }`, and for `said` also `at` (the second), `text` (his words there), `along` (every place it is said
at, 0–1 of the film, the best first) and `read(n)`, which fetches the nth of them, `{ at, text, marks }`.
`excerpt()` and `<Marked>` cut a text around the words found; `--marked`, `--marked-edge` and `--marked-ink` say how they are lit.

## What it may say of itself

| static | what it does |
| --- | --- |
| `few(wide)` | how many are shown at first; needed |
| `byKind` | it asks for some of each kind, and shows them all together |
| `saysSubjects` | it says the subjects found itself |
