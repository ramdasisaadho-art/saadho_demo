# AGENTS.md

How to work in this repository, for people and AI agents alike. Read it before changing code.

## What this is

saadho.org, built with Astro: the pages' words are in MDX, their parts are React components, and
the result is plain HTML pages (`make html`). The design is earthy, calm, meditative and minimal.
Motion is slow and soft.

```
content/          what the site says
  pages/          one .mdx per page; its address is its path (pages/programs/panchakshari.mdx)
  site/           the navigation, the footer, sign-in (YAML)
  forms/          the forms' words (YAML)
assets/           every image the pages use, named in images.yaml
src/
  pages/          the routes: [...slug].astro draws every page in content/pages
  layouts/        SiteLayout.astro: the head, the page's look on <html>, navigation, footer
  sections/       one folder per MDX tag: Faq/Faq.astro (the tag), faq.js (what it may hold),
                  FaqAsk.jsx + faq-ask.css (its design). parts/ is what sections share
  components/     shared React pieces: Button, Quote, BloomPhoto, icons/ …
  nav/ footer/    the header, the phone menu, the bottom bar; the footer
  forms/          the panels, their fields and the sheet they open in
  studies/        designs being tried, and the /study pages that switch between them
  playground/     components by themselves, and the /playground pages that show them
  lib/ styles/    hooks and helpers; theme.css (colours), tokens.css (everything else), base.css
checks/           earlier tests, no longer kept up (see 10)
archive/          the React prototype this came from, the animation studies, documents. Frozen
```

Imports use `#sections/…`, `#components/…`, `#lib/…`, `#assets/…` (package.json, `imports`), and
`./` inside a folder. An image imported by itself takes `?url`.

## The rules

### 1. Words live in `content/`, never in components

- A section is a tag. Its attributes are settings; everything inside is Markdown. `src/lib/readSection.js`
  turns that into plain data, and the section's own `<kind>.js` says which words are which. So a
  React design is given props and never knows about Markdown.
- What a tag may hold is checked as the site builds: `attrs` and `holds` in the section's `<kind>.js`,
  and `src/lib/smallTags.js` for the small tags. Anything wrong stops the build and names the page and
  the section. Say what is wrong in words an editor understands.
- No component asks which page it is on, or tests for a particular key or label. If it needs to know
  something, the content says it.
- A page names its own look: `theme` and `marks` in its front matter, `design` on each section.
- An image is used by its name in `assets/images.yaml`, which also holds its alt text and framing.
- Approved wording is never changed in passing, typographic marks included.

### 2. React for the parts, Astro for the pages

- Anything reused is a React component. `.astro` files are only routes, layouts and the wrappers
  that stand for MDX tags: Astro can use React, but React can't use Astro.
- Each part that moves or responds is an island. A section is `client:visible={NEAR}`; what is on
  screen at once is `client:load`. What does neither has no `client:` at all, and ships no script.
- An island's component is its file's default export, `export default island(Name)`. React context
  doesn't reach from one island to another; `island()` hands each the page's marks.
- **The first render must match the built HTML.** While rendering, never read `window`, the clock,
  the time zone, the language or storage. Wait for `useHydrated()`, or do it in an effect. Round any
  number that comes from `Math.sin` and the like. The page is built once, so a date worked out while
  building is wrong the next day: work it out in the browser.
- What must be right before the first paint, before React is there, is a few lines of inline script
  (SiteLayout's navigation layout, `sections/Hero/opening.js`).
- With script off, every word is still there to read (`@media (scripting: none)`).
- Each section stands in a `.page-part`. A rule about the section before or after it goes through
  that (`:where(.page-part):has(.hero) + :where(.page-part) .program-section`), never `.a + .b`.

### 3. Design values live in tokens

- Component CSS takes colours from `styles/theme.css` and the rest from `styles/tokens.css`: no raw
  hex, no `rgba()` of a palette colour, no anonymous `cubic-bezier()`. For a one-off transparency,
  `color-mix(in srgb, var(--token) N%, transparent)`. Neutral highlights and shadows inside one
  recipe (the glass, a button's glaze) may stay literal.
- Write `backdrop-filter` alone, never beside `-webkit-backdrop-filter`: the build adds the prefix, and
  given both it keeps only the prefixed one, so Chrome loses the glass (never seen in `make dev`).
- A value two components use, or that someone might change across the site, is a token. Choreography
  and geometry only one component needs are custom properties on its root.
- A theme only sets palette values. Components never ask which theme is on.
- Type: put the role's class in the JSX (`t-display`, `t-title`, `t-heading`, `t-body`, `t-label`, …;
  tokens.css, Type). Component CSS never sets font sizes, weights, line heights or tracking. Where a
  class can't reach, use the role's tokens.
- z-index comes from the `--z-*` scale.
- `@property` claims a name for the whole site, whichever file it is in: such a name begins with its component's
  (`--brand-near`, never `--near`), or another component's value of that name silently becomes a 0.

### 4. Components: small, separate, reusable

- One component, one file, one stylesheet it imports itself, after the shared components it uses.
  A file never styles another component or reaches into it: pass refs and callbacks.
- A shared component's own size and spacing are written `:where(.name)`: in the built site its
  sheet can come after the sheet of whoever uses it (not in `make dev`), and a plain class would then win.
- Look in `src/components` and `src/sections/parts` before writing anything. Extend with a prop
  rather than copy. The same thing looks and behaves the same everywhere.
- Marks, rules, arrows and icons are drawn with the logo's brush (`components/icons`), never a CSS
  hairline or a generic icon set where a brush version exists. A design names the marker (`flame`,
  `bead`); the page's `marks` say how it is drawn. The one exception is another brand's mark (WhatsApp, Facebook),
  which keeps its own true shape: `components/icons/BrandIcon.jsx`.
- Stateful behaviour lives in named hooks, documented at the top.
- `block__element`, `block--variant`, `is-*` and `data-*` for state. Flat selectors. Join with `cx()`.

### 5. Layout survives any content

- Measure, don't compute from item counts. Rows use `min-height` and padding, never `height`.
- The navigation's layout is decided once (`nav/useNavLayout.js`) and written on `<html>` as
  `data-nav-layout`; CSS follows that, not a media query of its own.
- Breakpoints script needs are in `lib/breakpoints.js`.
- Try long labels, more items, a missing photo, 360px and the 1024–1240px range.

### 6. Motion

- Timings come from tokens (`--dur-*`, `--ease-*`). Animate `transform` and `opacity`.
- Script never repeats a CSS duration: wait for the real thing (`afterTransitions()`, `lib/motion.js`).
- Reduced motion is one policy: nothing travels, light still changes. Every distance is multiplied
  by `--motion`. A wipe that can't stop says what it does instead under a `Reduced motion:` comment.

### 7. Accessibility is part of done

Everything works by keyboard: focus opens panels, Esc closes them, focus follows and returns. Use
`aria-current`, `aria-expanded`, `aria-controls`; what is hidden is `inert`. Photographs have alt text
from `images.yaml`; decoration has none.

### 8. Studies

A page's look is what its MDX says. Other designs are tried on its study page, `/study/<its address>`.
A talk's own page has one too, `/study/talks/<slug>` (`src/components/talks/read/README.md`, `next/README.md`).
While you work (`make dev`) two words stand low in a corner of every page, `Studies` and `Playground`: the ways there.

- **The panel:** Studies opens it: one line for everything that can be changed on this page, in the page's order and in
  plain words (`src/studies/parts.js` has the names), with what is chosen, in gold where it isn't the page's own. On the
  page itself there is nothing. Going over a line draws a line round its part of the page; a press opens its designs, which
  the arrow keys go through. The other way round, the line is lit whose part is under the pointer. What has one choice isn't
  listed. What a design is made of in the playground (9, `uses`) is linked under its designs. A tool, so a plain chevron and no brush (`src/studies/tool.css` is the look of every tool).
- **The address says what is chosen**, so a link shows it: `?faq=ask`, `?theme=valley`. Where a page has two
  sections of a kind, `?faq.<id>=ask` is one of them. `src/studies/choiceGroups.js` lists what there is.
- **A section of several parts** (the talks: how one is found, how each stands in the list) has a line for each, and
  `?card=opens`. Its `<kind>.js` gives its designs by part (`parts`), as `STUDIES` does. The element that is a part says so,
  `data-part="card"`: that is all the page's own code knows of the panel. A new part has its name in `parts.js` too.
- **For a screenshot,** `?studies=0` leaves all of it out, on any page.
- Finished pages never import `src/studies`, and `make html` leaves all of it out.

To work on a design:

- **Try:** a new file in `src/studies/<kind>/` (a component, named like `FaqQuiet.jsx`, exported by name) and, in
  `src/studies/designs.js`, its import and a line in the kind's list of `STUDIES` (`quiet: [FaqQuiet],`, or
  `[FaqAsk, { surface: 'sand' }]` to try props of a design that is there). It takes the content the kind's
  `read` gives, and is in the panel by its name, after the page's own; the comment over its line is what the panel says of it. Nothing
  else. Never change a picked design to try something: add one beside it.
- **Pick:** move it to `src/sections/<Kind>/`, give it its island, add its name to the kind's
  `designs`, and name it in the page's MDX.
- **Set aside:** take its line out and move its files to `archive/`.

### 9. The playground

`/playground` is the collection: every component by itself, living. `/playground/<name>` is one of them, large, with the
tools to look at it by. Like the studies it is there only in `make dev`: finished pages never import `src/playground`, and
`make html` leaves it out. `Playground`, low in the corner of every page, leads there. The pieces stand by what they are for,
in the order one meets them on the site; in a group what is on the site comes first, then what is being tried.

- **Design here** what is one component, an animation or a transition. **Design in a study** (8) what is a section or a
  page's look: how it stands among the page's words and beside its neighbours is half of it.
- **To add one:** a folder, `src/playground/<name>/`, with a `piece.jsx` in it. Nothing else; it is in the collection by
  being there. What it may say is at the top of `src/playground/tools/pieces.js`.

  ```jsx
  export default {
    title: 'Play and pause ring',
    about: 'Plays and pauses a film.',
    group: 'The talk’s page',
    uses: '/study/talks/<slug>?read=dusk',
    on: ['night', 'paper'],
    states: { paused: {}, near: { as: 'hover' }, playing: { isPlaying: true } },
    ways: [['paused', 'playing'], ['playing', 'paused']],
    draw: ({ go, state, ...props }) => <PlayRing {...props} onClick={() => go(props.isPlaying ? 'paused' : 'playing')} />,
  };
  ```

- **Say what it is for and where it stands:** `group` (another word makes another group), and `uses`, the address it is seen
  at, or one for each version, `{ gold: '/talks' }`: a page's address says it is on the site, a study's that it is being
  tried, and none (`uses: {}`) that it was not picked. Without `uses` it is being tried; `picked: 'thread'` says
  which version was chosen, until it is there. Keep it true when it moves.
- **Its small picture** shows it whole, laid out at a page's width and made small. `tile` says it better where that isn't
  enough: another state, ground or width, or of a long list what the picture ends with; `size` makes it first in its group.
- **States** are props. `as: 'hover'` (`active`, `focus-visible`) shows the component's real `:hover` with no pointer on it:
  write nothing for it in the CSS. The same component goes from state to state, so what is seen on a way is what a page shows.
- **To compare,** `versions: { ring: draw, bead: draw }` in place of `draw`: they stand together, in the same state (a part of a
  page, `wide: 'page'`, one at a time, in the same place), and
  play the same way together; `?version=ring,bead` shows two. Once one is picked the others go (to `archive/`, if they are worth keeping).
- **The address says what is on show** (`src/playground/tools/look.js`), for a link or a screenshot:
  `/playground/button?state=all&on=night&tools=0`, `?way=near.pressed&speed=0.1`, and stopped in the middle, `&speed=0&at=0.4`.
  Speed reaches CSS and `el.animate()`; what a script draws by the clock, and its timers, keep their own pace.
- **Look at all of it** before it goes to a page: every state on every ground it will lie on, each way at ¹⁄₁₀, reduced
  motion, a room of 360.
- **Into the site:** move the component's files to `src/components` or `src/sections/…` (4), and let its `piece.jsx` import it
  from there. It stays in the collection. There is never a second copy: until a page or a study uses it, it lives in its
  playground folder; from then on, in the site.

### 10. Leave it cleaner, and check

- Remove dead code, unused CSS and images, and anything written twice. Keep comments true: they say
  why, briefly, in plain words.
- **No tests.** This is a demo website: don't write tests, and don't run or extend the ones in `checks/`.
  Instead, make sure it builds (`npx astro build`), and look at what you changed in the browser, on a phone's
  width and a laptop's. No errors or hydration warnings in the browser's console.
- Say plainly what changed on purpose, and what you haven't checked.
- Nothing is pushed, or merged to `main`, until it has been seen on the local site and approved.
