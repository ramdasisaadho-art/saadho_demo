# The Seva page, in several designs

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
- `#forms/FormButton.jsx`, `#components/Button.jsx`, `#components/Photo.jsx` and the others a page of the site uses.

## What the words and roles are

- The words are the document's (`archive/docs/7. Seva_1.1 Updated.docx`), typographic marks included; two slips of its text are mended
  ("on one at a time", "which of the old patterns appear"). The small labels of an open role are `words.roles.detail`: `role` is the
  document's, `requirements` the owner's word, `apply` a **draft**.
- An item's `title` is its first words (the document sets a colon or a full stop after them): a design may set it apart; it needs no mark of its own.
- Of the roles, only the Digital Media Lead is the document's (its `intro` is a draft, and whether it has a stipend isn't said: no tag).
  The other eight and the repeats of `many` are **samples** (`sample: true`), made to try the page with. A role of unknown stipend has
  no `stipend`: a design shows neither tag.
- The form's questions (`given/apply.js`) are drafts. Its answers go nowhere: `send.js` pretends, as for every form here.
- Mind the lengths: one title is very long, one very short; requirements run from 1 to 8; `many` is 40 roles in five departments.

## What to mind

- There is no header here: leave `--nav-h` free at the top.
- The rules of the site hold: words in `given/`, type by role classes, tokens, `.page-part`, motion by tokens and `--motion`, keyboard and
  `aria-*` (AGENTS.md, 1 to 7).
- Class names begin with the design's name. Only its own CSS is loaded where it is shown, but all of them are with `version=all`.

## Seeing it

- As a real page: `/playground/seva-page?version=<name>&tools=0`, and `&state=` one of `roles` (nine), `one` (the real one only) or `many` (40).
- Beside the others: `/playground/seva-page?version=<name>`; `&room=phone`, `tablet`, `laptop`, `all` or a width, `556`.
- `/seva` itself doesn't exist yet: on the page "Seva" of the playground the site's "not ready" page stands where the page will be.
