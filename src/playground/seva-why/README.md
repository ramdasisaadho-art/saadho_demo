# “Why seva” on the Seva page, in several ideas

What comes under the wall of photographs in `<AmongHero>` of `content/pages/seva.mdx`: a wide photograph, the second paragraph and the last sentence.
`now` is the site's own. The first photograph, the wall and “Why seva” with its first paragraph stay as they are.

## Building an idea

1. `ideas/<name>/<Name>.jsx`, its component as the default export (`ideas/shore/Shore.jsx`), and beside it its CSS, which it imports. The folder makes it a
   version, and is empty until then; other files in it are its own parts. Nothing is taken from another idea.
2. Its name and note are in `piece.jsx`. Look at what you have built, and make the note true.

       export default function Shore({ two, last, wide }) { … }

It draws all that stands between the wall and the six people, with the room over and under it. It has no heading of its own: it still belongs to “Why seva”.

## What it is given

| | |
| --- | --- |
| `two`, `last` | the second paragraph and the last sentence, read from the page's file (`given/section.js`). Never write them in a design |
| `wide` | the photograph the page has there now, `seva-beyond-cities` |
| `photoOf(name, { position, positionNarrow })` | `given/section.js`: any photograph of `assets/photos/seva`, and `article-ocean`, by its name in `assets/images.yaml` |

New for these ideas: `seva-circle`, `seva-embrace`, `seva-serving`, `seva-walk-by-night`. The last three are tried in `playground/seva-sadhana` too, as `sadhana-…`: on
the page a photograph stands once, so what is picked there and here must not share one.

## Seeing it

- `/playground/seva-why?version=<name>&tools=0`: on its page, under the site's own opening and before the six people, opened as one comes to it.
  `&state=alone`: the part by itself.
- With the tools round it: `/playground/seva-why?version=<name>`, `&room=phone`, `full` …
