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
| a quote; who said it | `t-statement-m`; `t-author` | `Quote` has both |
| a note under a call, a hint, a field's name | `t-body-s`, `t-meta` | 15 |

Hindi beside a role: `t-hindi`. A colour is never part of a role.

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

## Mahashivratri's own

The weight of its name in the hero, and the rooms its paintings make (each says so in its CSS). All else is the same.
