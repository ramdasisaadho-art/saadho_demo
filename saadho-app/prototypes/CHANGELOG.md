# Changelog

What changed in the saadho.org prototypes, newest first. Design studies live in
`../../saadho-animations`; changes there are listed where the site uses them.

## 2026-12-14: Program page, painted footer

### Added
- **Panchakshari program page**, now the page the prototype opens on (`src/pages/program/`):
  the photo hero (Gurudev with folded hands), its call and four facts, then a closing call on
  the plain paper. `ProgramPage` is a template; each program is a content file
  (`panchakshari.js`). The facts' wording is a draft, pending editorial approval.
- **Painted footer** (`footer/PaintedFooter`), the main footer: the page runs out into a
  watercolour of the ashram's valley and the links sit on its bare paper. From the approved
  study in saadho-animations/footer (`scripts/sync-footer-painting.mjs`, `--paper-painted`).
- **Addresses** (prototype, `src/routes.js`): `#/satsang` shows the Satsang page; anything
  else the program page. The header, phone menu and bottom bar mark the page you're on.
- `ClosingCall`: a page's last word before the painted footer.

### Changed
- The footer is split in two: `FooterLinks` (the shared words) inside `PaintedFooter` or
  `HimalayaFooter` (Satsang's dark one, as before). Each page picks its own.
- The dark footer takes the painted footer's link layout: two columns on phones, where the
  middle of three runs beside the other two (132px shorter at 390 wide), the base row wraps,
  and group titles sit a little further from their links.
- The Satsang hero is now `hero/PageHero` plus Satsang's calls and facts, and `SatsangStrip`
  draws through `FactStrip`. No visible change (0 changed pixels at 390 and 1440).

## 2026-12-14: Typography system, serif candidates

### Added
- **Type roles.** One hierarchy for the whole site, defined once in `src/styles/tokens.css`
  and worn as classes from `src/styles/base.css`: display, title, heading, statement-l / -m /
  -s / -xs, lede, body, body-s, meta, label. Each role is a whole recipe (family, weight,
  size, line height, tracking). The large ones grow smoothly from a 360px phone to a 1440px
  laptop; the small steps sit a major second apart (12, 13, 15, 17, 19). Components wear the
  classes, or `font: var(--font-<role>)` where a class can't reach, and set only colour and
  layout. AGENTS.md §3 states the rule and the few geometry exceptions.
- **Type specimen** (`?specimen=type`, prototype only): every role with its live values and
  Saadho's words, plus a Sanskrit transliteration line.
- **Serif preview** (`?serif=<id>`, prototype only, `src/fontPreview.js`): try Newsreader,
  Literata, Cormorant Garamond, EB Garamond, Alegreya, Spectral or Marcellus in place of
  Fraunces, on the real pages and the specimen. A candidate without a 300 weight sets the
  light roles to 400 on purpose.
- `--serif-axes` / `--serif-axes-display`: the serif's own variation settings, so changing
  typeface is one edit (they were repeated in 15 places).

### Changed
- All serif statements share one line height (1.35); a few rows were re-padded to keep
  their height.
- The phone menu and hero titles follow the shared fluid line (about 1px larger on phones).
- The facts strip's small lines are 13px on phones (were 12px); footer column titles use the
  label role; the phone menu's Live tag is 12px (was 10px).
- Form fields inherit the page font.

### Removed
- The old one-off size tokens (`--fs-xl`, `--fs-2xl`, `--fs-3xl`, `--fs-display`,
  `--fs-title`, `--fs-statement-*`, `--fs-label`, `--track-label`) and the unused `.serif` and
  `.title` classes.

### Known
- Fraunces, as loaded today, sets the macrons on ā and ī in the wrong place, so IAST words
  like Sādhanā render wrongly. Newsreader and Marcellus lack the dot-below letters (ṛ ṣ ṇ ṃ ḥ).
  Literata and Spectral cover all of them.

## 2026-12-13: Satsang page reset, new site menu

### Changed
- **Satsang page.** Only the hero remains: the photo edge to edge under a dark fade at the
  top and foot, light words, Join on Sunday and Ask Gurudev with their fold-out panels. The
  first, longer design (scenes over the Himalayas) is frozen in `archive/satsang-v1/` and is
  not built.
- **Site menu.** Gurudev · Satsang · Programs · Teachings · Meet Gurudev · Saadho Naad ·
  Seva · Donate · Sign in. Programs and Teachings open panels; Programs has an "Advanced"
  group. Donate is a plain link; campaigns are reached from the Donate page. Ask Gurudev is
  reached from the Satsang page.
- **Phone bottom bar.** Home · Satsang · Programs · Namo Abhyas · Menu. The fourth tab reads
  Teachings once the person has completed Namo Abhyas (`?namo=done`). Labels fit five places
  from 360px.
- **Phone header.** Logo · Sign in (your circle once signed in) · ☰. Sign in opens the same
  card as on laptops.
- **Footer.** Its columns follow the menu, and its words come from the navigation content.
- Hero photo framing for phones lives in the content (`photo.positionNarrow`).

### Added
- **Footer scene.** The end of the Himalaya descent (dusk sky, misty ranges, the ashram with
  its lamp lit) as one still SVG at the top of the footer, loaded only as the footer nears
  (36 KB compressed). Generated by `footerSceneSvg` in saadho-animations and copied in by
  `scripts/sync-himalaya.mjs`.
- **Link groups** in the navigation content (`{ label, items }`), shown in the header panels,
  the phone menu and the footer (`LinkGroups`).
- **Bar shortcuts to pages**, and `before`: what a tab shows until a person reaches a
  milestone.
- **Brush icons** for Home (the ashram, its lamp lit) and Namo Abhyas (joined palms, in a
  bow), each with its own release motion.
- **Donate's pulse as a way out.** In the phone menu, Donate pours its clay wave, then opens
  the Donate page (`usePulseExit`); at once under reduced motion.

### Studies and references
- **Hero panels study** (`saadho-animations/hero-panels/`, `make hero-panels`): Join on
  Sunday and Ask Gurudev opening into their forms, the design the site's panels come from,
  with its handoff notes (`HANDOFF.md`) and a screenshot in the top-level README.
- **Satsang v4 study** updated, with its photos in `saadho-animations/satsang/photos/`.
- **Reference documents**: the Satsang and Live Satsang copy and the site plan
  (`saadho-animations/ref/`), the PNS 1.1 document, and two Stitch designs for the Donate page
  and the Winter Seva campaign (`saadho-app/ref/`).

### Removed
- The full-page Himalaya backdrop, its hook and the `?bg` / `?dusk` previews.
- The You tab in the bottom bar, the old About / Sangha / Wisdom sections, the Program
  Finder line, and their photos.

## 2026-12-11 to 2026-12-13: First prototypes

- The site's navigation: a still header whose light changes, panels with photos that bloom
  into colour, the phone menu that opens as a ripple, the bottom bar with brush icons, and
  Donate's clay pulse. Content in one CMS-shaped object (`navData.js`, `normalizeNav`).
- Sign in and My Sadhana Space in the header card and the phone menu.
- The first Satsang page: hero, sections below it, the Join and Ask panels shared across the
  page, and a version set in the Himalayas (now archived).
