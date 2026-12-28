# What a talk is about: what a design is given

Right under the film of a talk's own page (`../TalkPage.jsx`) stands what the talk is: its title, its day, its subjects, what
one can do with it. That is a part that can be exchanged: `about`. A design of it is one React component;
`AboutBook.jsx` is the one the page has: one leaf as wide as the film, his words on it, last of all, while he speaks.

**Try another:** a file in `src/studies/talk/about/` with its stylesheet, and a line in `src/studies/designs.js`:

    STUDIES.talk.about = { voice: { About: AboutVoice } }

It is then in the Studies panel of `/study/talks/<slug>`, and `?about=voice` shows it.
**Pick:** move it here with the pieces it uses, give it to `TalkPage` as its `About`, and to `../talk.js` as the first name.
Words of `about` in `content/site/talks.yaml` are handed on by `StudyTalk.astro` alone; then `talkPages.js` has to.

| Prop | What it is |
|---|---|
| `talk` | `title` (4 to 100 letters, half of them in Hindi: `lang={langOf(…)}`), `subtitle` and `summary` (either may be missing; a summary has up to 490 letters), `published`, `language`, `seconds` |
| `tags`, `base` | its subjects, one to three, `[{ key, name }]`; the address of the talks: `${base}/on/${key}` is a subject's list |
| `words` | the page's words, by group (`content/site/talks.yaml`) |
| `tools` | for `<TalkTools {...tools} />`, Save and Share; `bare`: their signs alone, `"narrow"`: on a narrow phone. Share opens out of its button, over the column that has `data-share-in` nearest round it; what it would cut in two gives way if it has `data-yields` (`../useSharePanel.js`) |
| `film` | as a design of `read` is given it (`../read/README.md`): `isOn`, `isPlaying`, `isWaiting`, `isOver`, `second` … |
| `read` | `read(Door)` draws the way into reading (below); `undefined` where there is none |

`AboutVoice.root = 'about-voice-page'` puts that class on the page: its stylesheet can set there how wide what is under the
film is (`--words-w`), how much of a window is kept for what begins under it (`--film-under`; the film gives way to it down
to `--film-keeps`), how wide the page stays all the same (`--page-least`), and the rest of what `talk-page.css` has at its top.

## Its pieces

- `DoorButton`, "Read what is said"; `SaidNow`, the sentence in a place as high as `--lines` (the longest in the talks has 163 letters); `SubjectsInLine`, the subjects as words in a line.
- `useSpeaks(film)`: whether it is his words that stand there now. `useSaidOnce(place, film, isGone)`: YouTube's own subtitles are
  kept off the film while the same words stand under it.
- What a study alone uses is with it, in `src/studies/talk/about/`: the small window on the valley (`ReadDoor.jsx`), what folds and unfolds by
  turns (`turns.css`).

## The door

A design of `read` may be a sheet over the page: then all that stands on the page is its door (`../read/Doored.jsx`). A design of
`about` puts it where it likes, and draws it itself: `{read?.(VoiceDoor)}`. It is given all the room that is left there. `VoiceDoor` is a
component of its own, not made anew at each drawing. It is given

| Prop | What it is |
|---|---|
| `said` | `{ name, text }`: the sentence being said, or that he will begin with; `name` tells it from the others |
| `lang` | its language |
| `sentences` | `{ pieces, now, play(n) }`: all of them, `pieces` being `null` until they are there (`../read/useSentences.js`) |
| `film` | as above |
| `ref` | for its button: the keyboard comes back to it |
| `onNear()`, `onPress(byKeys)` | a hand comes near it: what it opens is fetched; it is pressed (`isByKeys(click)`) |
| `isGone` | what it opens lies over the page |
| `words` | the words of `read` |

- **There may be no door:** nothing is said in the talk that can be read, or the design of `read` has none, because it stands on the
  page itself. `read` is `undefined` then, and that design comes after this one. So the title and
  what it is about have to do without it.
- **What holds the door holds the sheet too,** which is `position: fixed`: nothing round it may have a transform, a filter,
  `contain`, an opacity, or a layer of its own (`z-index`, `isolation`).
- **Its parts give way by themselves** to what Share opens: `data-yields` on the sentence, and on the button.
- **The place for the sentence is as high as the longest one,** so nothing under it moves as he goes on.

**The rules a design keeps:** those of AGENTS.md. With script off there is no door and no tools, and what
is said stands where the door is, all of it: nothing may lie over it. The study page can't show that (`npx astro build` with the
design in `TalkPage` can). Look at it at 390, 556, 710, 1000 and 1130, before the film plays, as it plays, paused and over; in Hindi; without a summary.
