# Saadho prototypes

React + Vite prototypes for the new saadho.org. Plain CSS with design tokens, no UI framework, so components move easily into the real app.

```bash
npm install
npm run dev        # http://localhost:5180
```

Photos are served straight from `../assests` (see `vite.config.js`). Drop a file there and reference it as `/file.jpg` in `src/assets.js`.

What changed, and when: [CHANGELOG.md](CHANGELOG.md).

## Typography

One hierarchy for the whole site. Each role is a complete recipe defined once in `src/styles/tokens.css` (family, weight, size, line height, tracking), and components wear its class from `src/styles/base.css`:

| Role | Class | Face | Size (phone → laptop) |
| --- | --- | --- | --- |
| display | `.t-display` | serif 300 | 42 → 80px |
| title | `.t-title` | serif 300 | 30 → 48px |
| heading | `.t-heading` | serif 300 | 24 → 30px |
| statement | `.t-statement-l` / `-m` / `-s` / `-xs` | serif 300 | 23 → 32, 21 → 26, 19, 17px |
| lede | `.t-lede` | sans 400 | 17 → 19px |
| body | `.t-body` / `.t-body-s` | sans 400 | 17 / 15px |
| meta | `.t-meta` | sans 400 | 13px |
| label | `.t-label` | sans 600, uppercase | 12px |

Component CSS sets colour and layout only; where a class can't reach, it uses the role's shorthand, `font: var(--font-<role>)`. To change the serif, change `--font-serif` and `--serif-axes` in `tokens.css`. To compare candidates first, use `?serif=` and `?specimen=type` below.

## Preview helpers

- `?now=2026-12-13T07:45:00+05:30`: pretend it's that moment (doors-open 7:30–8:00, live 8:00–9:00 IST)
- `?user=1` / `?user=0`: start signed in / signed out (otherwise as you left it; sign in from the header with any number and any 6 digits)
- `?avatar=photo`: the signed-in person has a profile photo (default: their initial)
- `?name=0`: …and hasn't given their name yet (their card shows how they signed in)
- `?glass=light`: milky header glass everywhere (default adapts: smoky over dark sections)
- `?menu=next`: phone menu features the next Satsang above Donate / Sign in
- `?namo=done`: the signed-in person has completed Namo Abhyas (the bottom bar's fourth tab reads Teachings instead of Namo Abhyas)
- `?bar=text`: phone bottom bar shows words only, no icons
- `#/satsang`: the Satsang page, with its dark footer. Any other address (`/`, `#/programs/panchakshari`, …) shows the Panchakshari program page with the painted footer, so the navbar moves between the two (`src/routes.js`, prototype-only)
- `?serif=newsreader`: try another serif in place of Fraunces (`newsreader`, `literata`, `cormorant`, `ebgaramond`, `alegreya`, `spectral`, `marcellus`; `src/fontPreview.js`, prototype-only, removed once a typeface is chosen). The serif's axes are the tokens `--serif-axes` / `--serif-axes-display`; a candidate whose lightest weight is 400 sets the light roles' `--type-<role>-weight` to 400
- `?specimen=type`: the type specimen in place of the page (header and footer around it): every type role with what it's for, its values as the browser computes them at this width, and Saadho's words in it, then an IAST line (`src/pages/specimen/`, prototype-only). Add `&serif=<id>` to judge a candidate across the whole hierarchy

## Where things are

| Path | What |
| --- | --- |
| `src/styles/tokens.css` | Colours (incl. `--mist`, the air photos dissolve into: the paper), type (the faces and the serif's axes; the scale: small steps a major second apart around the 17px body; and the roles, display, title, heading, statement-l/m/s/xs, lede, body, body-s, meta, label, each a whole recipe, `--type-<role>-size` / `-lh` / `-track` / `-weight`, the large ones fluid from a 360px phone to a 1440px laptop, with a `--font-<role>` shorthand), radii, shadows, layout (`--nav-h`, `--tabbar-h`, `--pair-gap`), motion (incl. `--dur-release` and the menu's `--ripple-*`). Start here to change the look. |
| `src/styles/base.css` | Reset, the type roles' classes (`.t-display`, `.t-title`, `.t-heading`, `.t-statement-l` / `-m` / `-s` / `-xs`, `.t-lede`, `.t-body`, `.t-body-s`, `.t-meta`, `.t-label`, `.t-strong`: components wear these, and set only colour and layout; see AGENTS.md §3), layout helpers, page-level rules |
| `src/styles/motion.css` | Motion shared across components (registered custom properties like `--bloom`). Reduced motion: one policy in `base.css` + the `--motion` token (nothing travels; fades stay); wipes say what they do instead in their own CSS |
| `src/brand/` | Logo + mark as SVG (traced from the PNG), favicon |
| `src/components/nav/` | Header: still, only its light changes (laptops: logo · links · Donate · Sign in / you; phones: logo · Sign in / you · ☰, where a tap opens the same small card as on laptops, hung from the header's right end, and Sign in / you steps away while the phone menu is open, whose foot holds them). `header/`: `Navbar.jsx` composes `NavSections`, `SectionPanel`, `DonateMenu`, `AccountMenu` / `SignInMenu` (in a `DropCard`), `MenuButton` and `PulseEcho` (a mark's cream twin); state in `useNavMenus` (what's open: hover and focus on laptops, taps in the compact layout, where only the cards open; Esc returns focus to the card's button), `useNavSheet` (how the sheet moves), `useAccountSwap` (signing in/out); each part has its own CSS. `menu/`: the full-screen menu that opens as a ripple (`MenuOverlay.jsx` shell, `MenuRoot`, `MenuLevel`, `MenuLevels`, `MenuPulse`, `menu.css`, `ripple.js`); between levels the section you tap travels up to head its level and back, and Donate opens with a pulse, a wave of clay from its pill with the paper close behind (`useMenuSteps`, `MenuPulse`; without pages of its own, Donate is a link, and the same wave leaves a fresh page before its page opens and the menu closes: `usePulseExit`), while the header's logo and ☰ turn cream exactly where the clay passes beneath them (`usePulseMarks`, `PulseEcho`). `tabbar/`: the phone bottom bar: Home · Satsang · Programs · Teachings, then Menu (no You: signing in lives in the header and the menu's foot); the fourth tab reads Namo Abhyas until the signed-in person has completed it (`user.milestones`), then Teachings (not on a phone on its side, where the screen is too short; what must stay clear of it reads `--tabbar-room`, 0 where there's no bar). **Content** (the sections Gurudev, Satsang, Programs, Teachings, Meet Gurudev, Saadho Naad and Seva, with their pages, which may be gathered into labelled groups, such as Programs' Advanced, and their photos; Donate, a plain link; Live; the bottom bar's shortcuts, each a section or a page and optionally a `before` that shows until the person has a milestone; My Sadhana Space and its pages; the sign-in words; the footer's note, links and sections): one object in `navData.js`, in the shape the CMS will send. `navContent.js` checks it (`normalizeNav`: never throws; references may use a key as written or as made safe) and `NavContentProvider` (in `App.jsx`) shares it, so the header, phone menu, bottom bar and footer all follow one edit. Components read it with `useNavContent()`, never by importing the data. |
| `src/components/unfold/` | Native dialog and its reversible paper animation |
| `src/components/fields/` | Shared contact fields, ink lines, and validation |
| `src/components/satsang/` | `SatsangStrip` (the next Satsang as four facts, worked out from the date and drawn by `FactStrip`), `NextSatsangCard` (reuse on Home + My Sadhana Space), `JoinPanel` and `AskPanel` (opened by the Satsang hero) |
| `src/components/` | `Button` (incl. `tint`, Donate's pill; `pour` / `poured`: clay pouring into it behind the logo's wave, shared by the header and the phone menu), `Avatar` (a person in a clay circle; `pressable`: the "you" circle that bows, squashes and soaks up ink, the same in the header and the phone menu), `BloomPhoto` (black-and-white photo printed onto the paper that blooms into colour; fetched only once asked for, `load`; on a page, `inView`: blooms once as it scrolls into view), `ArrowList` (rows whose brush arrow is drawn on as you hover; given `groups`, each group's title over its rows), `LinkGroups` (a section's pages in their groups, each with its small title: the one piece the header's panels, the phone menu's levels and the footer share), `MoreLink` (a quiet line with a link in it), `FactLine` (facts in a row with dots between; where a narrow screen breaks the row the dot at the break is left out), `SignOutButton` (the door and its words, header card and phone menu), `icons/BrushIcons` (the brush-drawn arrow, ink line, Sign out door and You figure; `scripts/sync-brush-icons.mjs` copies them from saadho-animations; every arrow leans the same way, set by `--lean` / `--push`), `icons/Emblem` (the four yogas and five fires drawn with the logo's brush, painted on stroke by stroke, then lit: as they come into view, when the parent says (`drawn`), or by the scroll as part of a held scene (`scroll`); `ghost` shows the under-drawing first; `scripts/sync-emblems.mjs` copies them from saadho-animations/emblems), `Photo` (shows a labelled placeholder until a photo exists), `Quote` (someone's words and their name after a short line, `s` or `l`; `marks` adds quotation marks; `read` lights each sentence as it is read; `arrive` brings a voice up into the light as you reach it), `FactStrip` (a few facts in a row, each a value over one quiet line, with screen-reader labels; `tone`, and `arrive`: its hairline drawn, then the facts one after another; the heroes' foot), `ClosingCall` (a page's last word on the plain paper: a short line, a quiet note and the call; it sits before the painted footer so the painting's sky always follows paper) |
| `src/components/backdrop/` | The footers' pictures, generated, never edited by hand. `footer-painting.svg`: the ashram's valley as a watercolour (3600 × 1049, transparent wherever its paper is bare), copied by `scripts/sync-footer-painting.mjs` from saadho-animations/footer; its paper is `--paper-painted` in `tokens.css` and must stay that exact colour. `footer-scene.svg`: the end of the Himalaya descent with the dark ridge in the footer's colour, drawn by `scripts/sync-himalaya.mjs` from saadho-animations/background, which bakes in `--bark` (re-run it when either changes) |
| `src/components/footer/` | The footers. Each page picks its own (`src/routes.js`), so a footer is added or dropped in one place. `FooterLinks`: the words both share, from the nav content (sections without pages together in the first column, each section with pages in a column of its own, two columns on phones; colours and logo size set by the footer around it through `--footer-*` properties). `PaintedFooter`: the main one, the page running out into the painting with the words on its bare paper (a lazy image in the flow, never cropped top or foot; light, so no `data-nav`). `HimalayaFooter`: the Satsang page's dark footer, its scene on the top edge fading up as it arrives (`data-nav="dark"`) |
| `src/components/hero/` | `PageHero`: one full screen, the photo edge to edge under a dark fade at the top (the header turns light over it) and at the foot; the title comes into focus word by word, then the lede, the calls and the facts (waiting, at most a second, for the photo and the title's font); the photo settles on load and drifts as you scroll away. The page passes its calls (`actions`) and facts; Satsang also passes `scene` and `columnRef` for its panels |
| `src/lib/` | `hooks.js` (scroll, surface, media query, reveal, in-view, and `useFocusCount`: how many items of a list have crossed a focus line, which held scenes follow; it and `useSurfaceUnder` watch with IntersectionObserver, so nothing is measured while scrolling…), `breakpoints.js` (breakpoints script needs, mirroring the CSS), `motion.js` (wait for CSS motion to finish instead of mirroring its timings), `links.js` (`isPlainClick`: whether a click follows a link right here, so script that takes over a link leaves new tabs and windows to the browser), `replay.js` (play a data-* flagged CSS animation once, again from the start on each tap), `cx.js` (class names), `satsang.js` |
| `src/lib/satsang.js` | Next Satsang date, language by Sunday-of-month, countdown, viewer's local time |
| `src/pages/satsang/` | Satsang page (not live): the full-bleed photo hero, and the Join and Ask panels it opens. **Hero**: `PageHero` with Join, Ask and the next Satsang's facts. Copy and photo in `content.js`. The first, longer design (scenes over the Himalayas) is archived in `archive/satsang-v1/`. |
| `src/pages/program/` | Program pages: `ProgramPage`, one template (the photo hero with the program's call and facts, then the closing call), and a content file per program in the shape the CMS will send (`panchakshari.js`, from `ref/PNS_1.1 Updated.docx`, with its `ProgramContent` typedef). Its later sections come after the mobile-first layout study |
| `src/routes.js` | Prototype: the page, nav section and footer for each `#/` address (`useHashRoute` in `lib/hooks.js` follows it). The real site routes on its server |
| `src/pages/specimen/` | Prototype: the type specimen (`?specimen=type`): `TypeSpecimen` (every role, its sample from `content.js` and the IAST line), `useTypeReadings` (the values the browser computes, read again as the width changes) |
| `archive/` | Frozen reference, outside `src/` so never built. `satsang-v1/`: the first Satsang page design (see its README) |
| `src/assets.js` | Every photo slot, with what belongs in it |


### Satsang panels

The hero opens the Join on Sunday and Ask Gurudev panels.
Each sheet folds back into the button that opened it. The panels share a contact draft in
memory while the Satsang page is mounted. Both Join buttons lead to the live page when
the doors open.

`src/pages/satsang/panelPrototype.js` simulates submissions locally and provides a
placeholder invite. The study’s draft panel copy is in `src/pages/satsang/content.js`.
