# “Before you begin” on the Seva page, in several ideas

The part `<SceneSheet>` of `content/pages/seva.mdx`: the small line, the heading, four paragraphs and the photograph. `now` is the site's own.

## Building an idea

1. `ideas/<name>/<Name>.jsx`, its component as the default export (`ideas/glass/Glass.jsx`), and beside it its CSS, which it imports. The folder makes it a
   version, and is empty until then; other files in it are its own parts. Nothing is taken from another idea.
2. Its name and note are in `piece.jsx`. Look at what you have built, and make the note true.

       export default function Glass({ id, eyebrow, title, steps, photo }) { … }

It draws the `<section id={id} aria-labelledby={headingId(id)}>` and no `.page-part`: that is round it already..

## What it is given

| | |
| --- | --- |
| `eyebrow`, `title`, `steps` | its words, read from the page's file (`given/section.js`): `steps` are the four paragraphs. Never write one in a design |
| `photo` | the photograph the page has now, `seva-cloth` |
| `photoOf(name, { position, positionNarrow })` | `given/section.js`: any photograph of `assets/photos/seva`, by its name in `assets/images.yaml` |
| `patternsOf(steps[1])` | `given/patternsOf.js`: the second paragraph as `{ lead, patterns }`, its words and marks untouched |

New for these ideas: `sadhana-embrace`, `sadhana-still`, `sadhana-serving`, `sadhana-night-walk`, `sadhana-tilak`. In `assets/marks/seva-sadhana/`, as masks (imported with
`?url`, for `mask-image`): `still.webp` is the one who sits in `sadhana-still`, and `night-shadows.webp` the shadows on the ground of `sadhana-night-walk`. Each is
the shape of its photograph: give it the photograph's own box, and the same `object-fit` by `mask-size` and `mask-position`.

## Seeing it

- `/playground/seva-sadhana?version=<name>&tools=0`: on its page, between the parts of `/seva` that stand before and after it (to be seen, not pressed). It opens with the part near the
  top of the window: scroll up a little, and come to it as a visitor does.
  `&state=alone`: the part by itself.
- With the tools round it: `/playground/seva-sadhana?version=<name>`, `&room=phone`, `full` …
