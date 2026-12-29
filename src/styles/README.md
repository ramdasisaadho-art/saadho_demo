# How a page is set

The Panchakshari page (`/programs/panchakshari`) is the measure for letters and room on every page and form.
What it is made of is in `tokens.css`, under Type and Space. A new page takes it from there and measures nothing.

## Which voice says what

The class goes in the JSX. The serif names and speaks; the sans is read and pressed.

| What it is | Class | 360 → 1440 |
| --- | --- | --- |
| the page's name, in the hero | `t-display` | 40 → 72 |
| a section's title; a long one | `t-title`; `t-title-s` | 28 → 42; 28 → 32 |
| the small label over a title or an item; a button | `t-label` | 12 |
| the line under a section's title | `t-lede` | 17 → 18 |
| a paragraph, an item's words | `t-body` | 17 → 18 |
| an item's name; on a feature card, with its words | `t-heading`; `t-heading-l`, `t-body-l` | see `tokens.css` |
| a second name under it | `t-heading-s` | 17 → 20 |
| the line the paragraphs turn on; a page's last words | `t-highlight`; `t-highlight-l` | 20; as a heading |
| a quote; who said it | `t-statement-m`; `t-author` | `Quote` has both. A sentence set apart in an article or its card is `Quotation`, whose name is a `t-label`; painted, in an article or a section, `QuotePainting` |
| a note under a call, a hint, a field's name | `t-body-s`, `t-meta` | 15 |

Hindi: a passage is `t-hindi` beside its role, with a line height of `--type-hindi-lh` (1.7). A name or a question in Hindi keeps its
role and takes `--type-hindi-line-lh` (1.5), on `:lang(hi)`. There is no third, but the reading
sheet's own, which is read for many minutes. A colour is never part of a role.

**One exception to the measure: an article's text** (`components/articles/article-text.css`). It is read for many minutes, so it is a step larger
(19 → 20) and darker (`--ink-read`), its headings and verses with it: the `--type-read-*` tokens. In Hindi, large already, it is sturdier
instead. For long reading only: an article's head and foot, and every other page, keep the roles above.

## What lies between what

| Between | Token | px |
| --- | --- | --- |
| lines that say one thing together | `--line-gap` | 8 |
| a label and what it names | `--section-eyebrow-gap` | 14 |
| an item's name and its words | `--section-text-gap` | 16 |
| two paragraphs | `--section-para-gap` | 1em |
| a title and its line; a call and its quiet line; two fields | `--section-title-gap` | 20 |
| the parts of a column, or of a form | `--section-flow-gap` | 24 |
| two items; a call and what is over it | `--section-item-gap` | 32 |
| a section's head and its content | `--section-head-gap` | 48 → 64 |
| the top and foot of a band inside a section | `--section-band-y` | 60 → 80 |
| the top and foot of a section; after a painting | `--section-y`; `--section-y-half` | 88 → 120 |

The page's margin is `--gutter`, a line of reading `--measure`, a card's margin `--card-pad`.

## The parts that hold them already

In `src/sections/parts`: `Section` (ground, room, column), `SectionHead` (label, title, mark, line), `section-item.css`
(label, name, words), `section-text.css` (a run of paragraphs), `quiet-card.css`, `SectionCta` (the call and its line).
In `src/components`: `Quote`. In `src/forms`: `UnfoldSheet`, whose `--form-*` gaps every form shares.

## What always comes together

| What it is | Write |
| --- | --- |
| the least a finger finds | `min-height: var(--tap)`; a sign alone, `width` too |
| the grey flash under a finger | nothing: it is off for the whole page (`base.css`) |
| the keyboard's ring | nothing: it comes by itself, clay, and gold on a dark ground. Round another part than the one that has the focus: `outline: var(--focus-ring)` and its offset. In another colour: `outline-color` alone |
| a scrolled box that shows no bar | the class `no-bar`, in the JSX |
| a card on the page; lifted, or over others | `box-shadow: var(--shadow-card)`; `--shadow-card-lift` |
| a dark chip on a photograph | `background: var(--frost-dark)` with `backdrop-filter: var(--frost-dark-filter)`, words in `--cream-light` |
| a press sinking in | `var(--press)`; where the change has a curve already, `transition-duration: var(--dur-press)` |
| words giving way before others come | `var(--dur-go)` |
| a sheet, or a pill that opens | `var(--unfold)`, `var(--fold)`; where it goes a long way, `var(--widen)` |

Curves: `--ease` for what moves, `--ease-tone` for light and colour, `--ease-calm` for ink and colour that spreads, `--ease-unfold` and
`--ease-fold` for sheets, `--ease-spring` for a small drawn thing that springs back. A value only one component needs stays in it.

## Mahashivratri's own

The weight of its name in the hero, and the rooms its paintings make (each says so in its CSS). All else is the same.
