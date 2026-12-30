# The Seva page, in several designs

**`among` ("One of many") was picked, and is the site's page now:** `content/pages/seva.mdx`, its parts in `src/sections` (`AmongHero`, `People`,
`SceneSheet`, `Ways`, `Roles`, and the design `among` of `Closing`), the roles in `content/roles`, their small words in `content/site/roles.yaml`, the form in
`content/forms/seva-apply.yaml`. Its folder here only hands those parts the playground's words and roles. A change to it is made there.

Each design is a whole page for `/seva` (volunteering). It is a folder of its own, `pages/<name>/`, and takes nothing from another
design: what two would share is in `given/`, or in the site. `plain` lists everything bare, to show that the ground holds; it is
deleted once the designs are here.

## Adding one

1. `pages/<name>/<Name>.jsx`, its component as the default export (`pages/soft-leaf/SoftLeaf.jsx`), and beside it its CSS, which it
   imports. The folder makes it a version; other files in it are its own parts.
2. In `piece.jsx` its name under `names` and a sentence or two under `notes`, in plain words, for the owner. They are written out there
   because the playground reads them before it loads anything.
3. A page that wants a colour or marks of its own says so beside its component, as a content page does in its front matter:

       export const theme = 'dusk';       // unless the address asks for another (?theme=)
       export const marks = 'leaf-gold';  // the set Ornament draws with; left out: the brush's own

Taking one out: delete the folder and those two entries.

    export default function SoftLeaf({ words, roles, applyTo }) { … }

## What it is given

| | |
| --- | --- |
| `words` | every word of the page, by section: `given/words.js` says what each has. Never write a word of the page in a design |
| `roles` | the open roles, a list: `given/roles.js` says what a role has. A design shows as many as it is given: 1, 9 or 40 |
| `applyTo(role)` | the form for a role: `<FormButton form={applyTo(role)} label={words.roles.detail.apply} />` opens the site's own panel, its head saying the role, its department and place |

A button of the page's words is `{ label, to }`; `to` is `#roles`, so the section of the roles has `id="roles"`.

Beside these, from `given/` and the site:

- `given/Video.jsx`: `<Video />`, the film of "How seva transforms the seeker" as a talk's card has it. It is as wide as its place: give it
  a box. `words.transforms.video` has its words and the address of the talk's page.
- `given/rolesSection.js`: `rolesSection(words.roles, roles)` is what the site gives its section of the open roles, for a page here that draws one of that
  section's designs (`src/studies/roles`).
- `#forms/FormButton.jsx`, `#components/Button.jsx`, `#components/Photo.jsx` and the others a page of the site uses.

## What the words and roles are

- The words are the document's (`archive/docs/7. Seva_1.1 Updated.docx`), typographic marks included; two slips of its text are mended
  ("on one at a time", "which of the old patterns appear"). The small labels of an open role are `words.roles.detail`: `role` is the
  document's, `requirements` the owner's word, `apply` a **draft**.
- An item's `title` is its first words (the document sets a colon or a full stop after them): a design may set it apart; it needs no mark of its own.
- The roles are the site's own files, `content/roles`. Of them only the Digital Media Lead is the document's (its `intro` is a draft, and whether it has a stipend isn't said: no tag).
  The other nine and the repeats of `many` are **samples** (`sample: true`), made to try the page with. A role of unknown stipend has
  no `stipend`: a design shows neither tag.
- `roles.list` (`more`, `shown`, `department`, `none`) and `roles.detail.close` are the small words of the directions, all **drafts**:
  `<MoreFoot words={words.roles} … />` takes them as they are.
- The form's questions (`content/forms/seva-apply.yaml`) are drafts. Its answers go nowhere: `send.js` pretends, as for every form here.
- Mind the lengths: one title is very long, one very short; requirements run from 1 to 16; a description is one sentence (`intro`), or that and several paragraphs more (`about`); `many` is 40 roles in five departments.

## The pictures

In `assets/images.yaml`, used by name (`<Photo name="seva-field" />`, `photoNamed`, `paintingNamed`). `position` is the crop of the first design to
use a picture; a design that crops it otherwise says so in its own CSS (`object-position`).

| Name | Shows |
| --- | --- |
| `seva-field` | three friends in green wheat |
| `seva-cloth` | two women painting a cloth |
| `seva-hands` | the hands painting: a small cut (700 × 525 px) of `seva-cloth` |
| `seva-tree` | a man tying a thread round a tree |
| `seva-garden` | Gurudev in the garden, a woman bowing at the left |
| `seva-meal` | a meal, seated on the ground |
| `seva-spring`, `seva-river`, `seva-sea` | the three watercolours: translucent, 1400 px, they lie on the page with no blend mode |

The photographs are in `assets/photos/seva/`, the paintings in `assets/paintings/`.

**The brush's stroke masks** (only `By hand` needs them) are in `assets/marks/seva-strokes/` (`hero-wide-1` to `-4`, `hero-narrow-1` to `-4`,
`way-1` to `-3`, `clay-wide`, `clay-narrow`). The images pipeline doesn't take that folder, which is right: a mask is sent as it is. Import them as URLs:

    const STROKES = import.meta.glob('/assets/marks/seva-strokes/*.webp', { query: '?url', import: 'default', eager: true });
    const stroke = (name) => STROKES[`/assets/marks/seva-strokes/${name}.webp`];   // url(${stroke('hero-wide-1')}) in a mask-image

## The second three: `walk`, `beside`, `margin`

Their ground, all drafts where it is words: `words.roles.ways` (which departments are Tan, which Man), `words.roles.detail.before` and `next`,
`words.transforms.items[n].at` (the second of the video where each point is spoken of, 'm:ss') and `words.transforms.playFrom`. Four pictures more:
`ashram-courtyard`, `gurudev-folded-hands`, `seva-ghat-close` and `seva-shawl` (small: 610 px wide, at most 320 on a page). And `<Video filmRef={ref} />`
puts the film itself in `ref.current`, so that `ref.current.play(second)` plays it from a second.

## What to mind

- There is no header here: leave `--nav-h` free at the top.
- The rules of the site hold: words in `given/`, type by role classes, tokens, `.page-part`, motion by tokens and `--motion`, keyboard and
  `aria-*` (AGENTS.md, 1 to 7).
- Class names begin with the design's name. Only its own CSS is loaded where it is shown, but all of them are with `version=all`.

## Seeing it

- As a real page: `/playground/seva-page?version=<name>&tools=0`, and `&state=` one of `roles` (nine), `one` (the real one only) or `many` (40).
- Beside the others: `/playground/seva-page?version=<name>`; `&room=phone`, `tablet`, `laptop`, `all` or a width, `556`.
- The page itself, with header, footer and bottom bar: `/seva`; other designs of its parts are tried at `/study/seva`.
