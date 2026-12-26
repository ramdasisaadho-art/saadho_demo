# What comes after a talk: what a design is given

At the end of a talk's own page (`../TalkPage.jsx`), after its questions, stands what leads on to another: `next`. A design
of it is one React component; `NextRows.jsx` is the one the page has.

**Try another:** a file in `src/studies/talk/` with its stylesheet, and a line in `src/studies/designs.js`:

    STUDIES.talk.next = { light: { Next: NextLight } }

It is then in the menu `next: rows ⌄` on `/study/talks/<slug>`, and `?next=light` shows it. The menu is the page's to
draw. **Pick:** move it here, and give it to `TalkPage` as its `Next` and to `../talk.js` as the first name.

| Prop | What it is |
|---|---|
| `next` | the talks to come after this one, the best first, three of them: `[{ talk, kind, reason, href }]` |
| … `talk` | as `talksForPage` gives it: `id`, `title`, `seconds`, `published`, `language`, `tags` … |
| … `kind` | `related`: this talk's file names it; `goesOn`: the next part of the same full talk, right after this one; `later`: a part further on in it; `also`: the same subject |
| … `reason` | why this one, a finished line in the words of `next` in `content/site/talks.yaml`; `null` for a `related` one with no subject in common |
| … `href` | its page |
| `fullTalk` | the longer talk this one was cut from (35 have one), or `null`: `{ talk, parts: [{ talk, from, to }], href }`, in seconds. **Every design offers it,** as a quiet link beside those that come next, never as one of them: `<FullTalk {...{ fullTalk, words }} />` |
| `talk`, `tags`, `base` | this talk; its subjects, `[{ key, name }]`; the address of the talks: `${base}/${id}` is one's page |
| `words` | the page's words, by group (`content/site/talks.yaml`) |

Which they are, and why, is worked out as the site is built (`src/lib/talks/next.js`): what a talk's own file says
(`related`, `fullTalk`, `copyOf`: `src/lib/talks/talk.js`), then the subjects and the words that talks share. `nextOf(id,
{ most, fits })` gives more of them, or only some.

**At the film's end.** A design may bring `AtEnd` too, or that alone (then the page's own `Next` stays):
`{ AtEnd: HushMoon }`. It is drawn on the film's still once the film is over and YouTube's player is gone, never over
it, and is given the same, with `onAgain()`: the film once more, from its beginning. The still's own sign to play is
put away meanwhile, so it has a button for that, the first in it: the keyboard goes there from the player.

**Something only a design being tried needs** is made in `src/studies/StudyTalk.astro`, in `forNext`: each thing in it is a
prop. So no finished page carries it. When the design is picked it moves to `talkPages.js`.

**The way over.** The pressed picture becomes the film on the next page (`../wayOver.js`). A design does nothing for it but
say which picture: `data-next` on what holds the link and its picture, and `data-becomes-film` on the picture, if it isn't
the only `TalkStill` there. That one is shown as it is at the moment the page is left.

**Its room** is as wide as the page, which is as wide as its film. One that needs more takes it itself. The room over it is
the design's own too. While the film still plays it stays in sight over this too (`../useStayingFilm.js`).

**The rules a design keeps:** those of AGENTS.md. It draws the same in the built page and as the browser takes over; each
talk is one link; with script off all of them can be reached.
