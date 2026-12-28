# The page of an article, in several styles

Each style draws a whole real article. It is a folder of its own, `styles/<name>/`, and takes nothing from another style: what two
would share is in `given/`, or in the site.

## Adding one

1. `styles/<name>/<Name>.jsx`, its component as the default export (`styles/wide-margin/WideMargin.jsx`), and beside it its CSS, which it
   imports. The folder makes it a version; other files in it are its own parts.
2. In `piece.jsx` its name under `names` and a sentence or two under `notes`, in plain words, for the owner. They are written out there
   because the playground reads them before it loads anything.

Taking one out: delete the folder and those two entries. `now` is the page as it is on the site, to compare with. `plain` is a trial of this
place, and shows how the blocks are gone through: delete it when the real ones come.

    export default function WideMargin({ title, lang, photo, facts, blocks, parts, site }) { … }

## What it is given

The article is always as it is now in `content/articles`: what is known of it comes from the server, its text from its finished page
(`given/articleOf.js`). Never copy words into a style.

| | |
| --- | --- |
| `title`, `lang` | `lang` is `en` or `hi`: put it on the element that holds the title and the text |
| `photo` | for `<Photo>`: `width`, `height`, `alt`, `position`, `tint` (its calm colour). There may be none |
| `facts` | `subject: { name, href }`, `day` and `date` (for `<time dateTime>`), `minutes` (“5 min”), `language` (Hindi only), `from` (“First published in …”, if it was) |
| `blocks` | the text, in order; the kinds and what each has are at the top of `given/blocksOf.js` |
| `parts` | `[{ id, name }]`, the names of its parts, where it has four or more |
| `site` | what the site's own components take (below) |

A block's `html` is drawn by `<Words as="p" html={html} />` (`given/Words.jsx`). A quotation comes without quotation marks round it, so
that each style draws its own or none. The signature is the last block, its blessing and its name apart; some articles have none.

From the site, by their own files:

- `#components/Photo.jsx`: `<Photo photo={photo} sizes="min(92vw, 640px)" />`; `eager` for the one at the top.
- `#components/StrokesAround.jsx` round `#components/icons/Ornament.jsx`: `<StrokesAround as="div"><Ornament name="bead" /></StrokesAround>`.
- `#components/Quotation.jsx`, a quotation as the site has it, if a style wants that one: `<Quotation name={name}>…</Quotation>`.
- `#components/articles/ArticleTools.jsx`, Save and Share: `<ArticleTools {...site.tools} />`.
- `#components/articles/ArticleNext.jsx`, the articles after it: `<ArticleNext articles={site.next} words={site.words} base={site.base} />`.
- `#components/articles/HowFar.jsx`, how far one has read; `how-far.css` says what the text needs for it.

## What to mind

- There is no header here: leave `--nav-h` free at the top.
- Hindi: `t-hindi` beside `t-body`, and line heights with room (`--type-hindi-lh`, `--type-hindi-line-lh`). The letters for long reading are
  the `--type-read-*` tokens. The site has no slanted letters: `em` and `strong` are set in `components/articles/article-text.css`.
- Class names begin with the style's name. Only its own CSS is loaded where it is shown, but all of them are with `version=all`.

## Seeing it

- As a real page: `/playground/article-page?version=<name>&tools=0`, and `&state=` one of `ocean` (English), `vivekananda` (three quotations, a
  list), `hindi`, `board-room` (a photo in the text, a list), `verse`
  (Hindi, eight headings, a verse).
- Beside the others: `/playground/article-page?version=<name>`; `&room=phone`, `tablet`, `laptop`, `all` or a width, `556`.
