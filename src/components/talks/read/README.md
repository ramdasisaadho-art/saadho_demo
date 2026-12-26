# Read what is said: what a design is given

A talk's own page (`../TalkPage.jsx`) has its film, what it is about, what is said in it and what is asked. How what is
said is read is a part that can be exchanged: `read`. A design of it is one React component. It decides how the words
stand and are lit, its tools, where it stands on the page at each width, and whether the film stays with one who
reads. What it does not make again it is given. `ReadPanel.jsx` is the one the page has.

**Try another:** a file in `src/studies/talk/` with its stylesheet, and a line in `src/studies/designs.js`:

    STUDIES.talk.read = { below: { Read: ReadBelow } }

It is then in the menu `read: panel ⌄` over the film on `/study/talks/<slug>`, and `?read=below` shows it. The menu is the
page's to draw. **Pick:** move it here, and give it to `TalkPage` as its `Read` and to `../talk.js` as the first name.

| Prop | What it is |
|---|---|
| `words` | the group `read` of `content/site/talks.yaml`, with `playFrom` ("Play from {time}") and `shareLine`. New words go in that file, and their names in `src/lib/talks/features.js` |
| `text.lines` | what is said in the language chosen, `[[second, words], …]`; `null` until it has been asked for |
| `text.wake()` | asks for it: in an effect, as the design first shows the words |
| `text.built` | the words as the page was built with them. **Draw it while `lines` is `null`**, in the first drawing too, even in something that is shut: it is where `lines` comes from, what a search engine reads, and what is there without script |
| `text.languages` | `[{ key, name, isRaw, isOn, choose() }]`, the talk's own first. `text.language` is the key of the one chosen, for `lang`; `text.isRaw`: it was written down by machine |
| `film` | `{ isOn, isPlaying, isWaiting, isOver, second, now, play(second), pause(), subtitles(shown), clock() }`. `isOn`: the player is there; `isWaiting`: it was pressed and can't play yet; `isOver`: it was seen to its end; `second`: where it is or will begin, `null` at its beginning; `now`: the number of the line being said, -1 for none; `play()` goes on, `play(16)` goes there; `clock()`: the exact second, for what moves in every frame; `subtitles(false)` keeps YouTube's own off the film while the same words stand beside it, `subtitles(true)` gives them back as the viewer had them |
| `find` | a word in the talk: `isOpen`, `query`, `type(words)`, `open()`, `close()`, `step(1)` to the next, `step(-1)` to the one before; `count` (`null`: no answer yet), `at` (from 0), `marks` (`Map`: a line's number → `[[from, to], …]`), `looked` (`{ line, n }`, the one looked at). `open()` puts the focus in `find.field`, a ref for the input, `close()` on `find.button`, one for what opens it |
| `asked` | `{ q, at }`: the reader comes from a search, for this word at this second, and the words are what they came for; else `null`. `find` is open with it from the first |
| `share(button, { at, text })` | shares a line; `undefined` while that is switched off |
| `talk` | the talk: its `title`, how long it is (`seconds`) |
| `page` | `{ root, film, isAlone, setAlone(true) }`: refs to the page and to the film's place, for a movement; and the film and what is said alone on the page (below) |

Times are for whole lines, ten to twenty seconds each. There are none for a single word, nor for the questions.

**Pieces**, for a design that wants them:

- `useInSight(list, given, { isOpen, begins, pace })`: the text keeps up with the film, goes to the word looked at, and to
  the line one arrived at. It never takes the page from someone who reads elsewhere: then `isAway` is true, and
  `back()` is the way back. `list` is a ref to the element whose children are the lines, one each,
  or which holds them deeper, each with `data-line="{number}"` (in passages, in paragraphs); `begins`: go to the
  line the film begins at as they first come; `pace`: how long a way to a line takes, in ms, else as the browser does it.
- `PlayRing` (`../PlayRing.jsx`), play and pause: `<PlayRing film={film} of={talk.seconds} words={words} onPress={…} />`; its
  size and colours are in `play-ring.css`.
- `SaidLines`, the lines with their times, `<SaidLines ref={list} {...given} />`; `FindIn`, the field that finds
  (`bare`: its words alone, without the box).
- The lines scroll in an element with `data-reading-pane`, where that has `overflow-y: auto`, else with the page. Then
  `--said-top` and `--said-foot`, set on the page's class (below), say how much of the screen is taken over them and
  under them: the header, a film that stays, the bottom bar.

## The page around it

`ReadBelow.root = 'read-below-page'` puts that class on the page, and the design's own stylesheet lays the page out by it:

    .read-below-page {
      --page-areas: 'film' 'read' 'about' 'asked';
      --film-place: sticky;
      --film-top: var(--nav-h);
      --film-z: 3;
      --said-top: calc(var(--nav-h) + var(--film-h));
    }

| It sets | For |
|---|---|
| `--page-areas`, `--page-columns`, `--page-rows`, `--page-gap` | the page's grid (`grid-template-areas` …). Its places are `film`, `about` (title, summary, tags), `read` (the design) and `asked` (the questions). As they are, one under the other |
| `--main: block` | the film and what it is about are one place, `main`, so nothing beside them pulls them apart |
| `--main-place: sticky` | …and stay in sight as one, under `--film-top` |
| `--page-w` | how wide it all is, inside the gutters |
| `--film-place`, `--film-top`, `--film-z` | `sticky`, and where; how high it lies |
| `--film-bleed`, `--film-r` | how far it goes beyond the column (to the screen's edges on a phone), its corners |
| `--film-paper: ''` | paper behind a film that stays, so that nothing that goes by under it is seen at its round corners |
| `--asked-space` | the room over the questions |
| `--beside-light` | `0`: what it is about and the questions go out softly, for something that takes their place, with `--beside-seen: hidden` they can't be come to |

It may read `--film-h`, how high the film is just now. For a state of its own: `.read-below-page:has(.read-below.is-open)`.

- **Over the film, or on a darkened page:** give `read` and `film` the same area, or let the design draw a fixed sheet
  under the film (`--film-z` over the sheet's `z-index`). Its root then makes no layer of its own.
- **The film never changes its place in the page's elements**, or YouTube's player begins again. It is moved and sized by
  these, or by a movement of `page.film` that comes to rest where they put it.
- **`page.setAlone(true)`** puts everything else away: what it is about, the questions, the talks close to it, the way
  back. `setAlone(false)` brings it back where the reader was. Give a way out, and let Esc be one. For the header's
  place too: `useNavGives` (`src/nav/useNavGives.js`).
- **What the share panel comes to lie over gives way to it,** so that no line is cut in two: `data-yields="lines"` on a line of
  what is said, `data-yields` on anything small (`../useSharePanel.js`). `SaidLines` has it.

**The rules a design keeps:** those of AGENTS.md, and these. It draws the same in the built page and as the browser
takes over. With script off all the words can be read, in both languages (`@media (scripting: none)`). A press on a line plays
it. The bottom bar covers the foot of a phone and of a window up to 1023px. Look at it at 390, 660, 890, 1265 and 1440,
in Hindi too, whose letters are taller, and with a talk of more than an hour.
