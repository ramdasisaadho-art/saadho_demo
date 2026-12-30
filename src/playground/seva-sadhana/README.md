# “Before you begin” on the Seva page, in several ideas

The part `<SceneSheet>` of `content/pages/seva.mdx`: the small line, the heading, four paragraphs and the photograph. `now` is the site's own.

## Building an idea

1. `ideas/<name>/<Name>.jsx`, its component as the default export (`ideas/inside/Inside.jsx`), and beside it its CSS, which it imports. The folder makes it a
   version, and is empty until then; other files in it are its own parts. Nothing is taken from another idea.
2. Its name and note are in `piece.jsx`. Look at what you have built, and make the note true.

       export default function Inside({ id, eyebrow, title, steps, photo }) { … }

It draws the `<section id={id} aria-labelledby={headingId(id)}>` and no `.page-part`: that is round it already..

## What it is given

| | |
| --- | --- |
| `eyebrow`, `title`, `steps` | its words, read from the page's file (`given/section.js`): `steps` are the four paragraphs. Never write one in a design |
| `photo` | the photograph the page has now, `seva-cloth` |
| `photoOf(name, { position, positionNarrow })` | `given/section.js`: any photograph of `assets/photos/seva`, by its name in `assets/images.yaml` |
| `patternsOf(steps[1])` | `#studies/scenesheet/patternsOf.js`: the second paragraph as `{ lead, patterns }`, its words and marks untouched |

`glass` is tried on the page now, as the study `misted` (`/study/seva?scenesheet=misted`): its component, hooks and pictures are in `src/studies/scenesheet/`, and
`ideas/glass/Glass.jsx` only draws it from there. Change it there. Its mist clears once, on the way down; to see it again, load the page again.

New for these ideas: `sadhana-embrace`, `sadhana-still`, `sadhana-night-walk`. `assets/marks/seva-sadhana/still.webp` is the shape of the one who sits in `sadhana-still`, as
large as the photograph: `ideas/inside/pictures/make.py` cuts its pictures by it.

## Seeing it

- `/playground/seva-sadhana?version=<name>&tools=0`: on its page, between the parts of `/seva` that stand before and after it (to be seen, not pressed). It opens with the part near the
  top of the window: scroll up a little, and come to it as a visitor does.
  `&state=alone`: the part by itself.
- With the tools round it: `/playground/seva-sadhana?version=<name>`, `&room=phone`, `full` …
