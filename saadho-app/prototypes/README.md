# Saadho prototypes

React + Vite prototypes for the new saadho.org. Plain CSS with design tokens, no UI framework, so components move easily into the real app.

```bash
npm install
npm run dev        # http://localhost:5180
```

Photos are served straight from `../assests` (see `vite.config.js`). Drop a file there and reference it as `/file.jpg` in `src/assets.js`.

## Preview helpers

- `?now=2026-12-13T07:45:00+05:30`: pretend it's that moment (doors-open 7:30–8:00, live 8:00–9:00 IST)
- `?user=1` / `?user=0`: start signed in / signed out (otherwise as you left it; sign in from the header with any number and any 6 digits)
- `?avatar=photo`: the signed-in person has a profile photo (default: their initial)
- `?name=0`: …and hasn't given their name yet (their card shows how they signed in)
- `?glass=light`: milky header glass everywhere (default adapts: smoky over dark sections)
- `?menu=next`: phone menu features the next Satsang above Donate / You
- `?bar=text`: phone bottom bar shows words only, no icons
- `?bg=mountains`: the Satsang page set in the Himalayas. The scene behind the page descends as you scroll, from the snow peaks to the deodar forest, and ends at dusk on the footer above the drawn ashram; the hero's photo dissolves into it and the sections open to the air (`&dusk=alpenglow` for the rose evening instead of the warm one)

## Where things are

| Path | What |
| --- | --- |
| `src/styles/tokens.css` | Colours, type, radii, shadows, layout (`--nav-h`, `--tabbar-h`, `--pair-gap`), motion (incl. `--dur-release` and the menu's `--ripple-*`). Start here to change the look. |
| `src/styles/base.css` | Reset, type roles (`.t-label`, `.t-statement`…), layout helpers, page-level rules |
| `src/styles/motion.css` | Motion shared across components (registered custom properties like `--bloom`). Reduced motion: one policy in `base.css` + the `--motion` token (nothing travels; fades stay); wipes say what they do instead in their own CSS |
| `src/brand/` | Logo + mark as SVG (traced from the PNG), favicon |
| `src/components/nav/` | Header: still, only its light changes (laptops: logo · links · Donate · Sign in / you; phones: logo · ☰). `header/`: `Navbar.jsx` composes `NavSections`, `SectionPanel`, `DonateMenu`, `AccountMenu` / `SignInMenu` (in a `DropCard`), `MenuButton` and `PulseEcho` (a mark's cream twin); state in `useNavMenus` (what's open), `useNavSheet` (how the sheet moves), `useAccountSwap` (signing in/out); each part has its own CSS. `menu/`: the full-screen menu that opens as a ripple (`MenuOverlay.jsx` shell, `MenuRoot`, `MenuLevel`, `MenuLevels`, `MenuPulse`, `menu.css`, `ripple.js`); between levels the section you tap travels up to head its level and back, and Donate opens with a pulse, a wave of clay from its pill with the paper close behind (`useMenuSteps`, `MenuPulse`), while the header's logo and ☰ turn cream exactly where the clay passes beneath them (`usePulseMarks`, `PulseEcho`). `tabbar/`: the phone bottom bar. **Content** (sections, their pages and photos, Donate, Live, bottom-bar shortcuts, My Sadhana Space and its pages, the sign-in words, footer columns): one object in `navData.js`, in the shape the CMS will send. `navContent.js` checks it (`normalizeNav`: never throws; references may use a key as written or as made safe) and `NavContentProvider` (in `App.jsx`) shares it, so the header, phone menu, bottom bar and footer all follow one edit. Components read it with `useNavContent()`, never by importing the data. |
| `src/components/satsang/` | `NextSatsangCard` (reuse on Home + My Sadhana Space), `RegisterForm` |
| `src/components/` | `Button` (incl. `tint`, Donate's pill; `pour` / `poured`: clay pouring into it behind the logo's wave, shared by the header and the phone menu), `Avatar` (a person in a clay circle; `pressable`: the "you" circle that bows, squashes and soaks up ink, the same in the header and the phone menu), `BloomPhoto` (black-and-white photo printed onto the paper that blooms into colour; fetched only once asked for, `load`; on a page, `inView`: blooms once as it scrolls into view), `ArrowList` (rows whose brush arrow is drawn on as you hover), `MoreLink` (a quiet line with a link in it), `SignOutButton` (the door and its words, header card and phone menu), `icons/BrushIcons` (the brush-drawn arrow, ink line, Sign out door and You figure; `scripts/sync-brush-icons.mjs` copies them from saadho-animations; every arrow leans the same way, set by `--lean` / `--push`), `icons/Emblem` (the four yogas and five fires drawn with the logo's brush, painted on stroke by stroke as they come into view, then lit; `scripts/sync-emblems.mjs` copies them from saadho-animations/emblems), `Drawer`, `Photo` (shows a labelled placeholder until a photo exists), `Quote` (someone's words and their name: `s` on a hairline among others, `l` set large), `Footer` |
| `src/components/backdrop/` | `useHimalayaBackdrop` (sets a page in the Himalayas; its code is fetched only when asked for) and `himalayaBg.js`, the scene itself, copied from saadho-animations/background by `scripts/sync-himalaya.mjs` |
| `src/lib/` | `hooks.js` (scroll, surface, media query, reveal and in-view…), `breakpoints.js` (breakpoints script needs, mirroring the CSS), `motion.js` (wait for CSS motion to finish instead of mirroring its timings), `replay.js` (play a data-* flagged CSS animation once, again from the start on each tap), `cx.js` (class names), `satsang.js` |
| `src/lib/satsang.js` | Next Satsang date, language by Sunday-of-month, countdown, viewer's local time |
| `src/pages/satsang/` | Satsang page (not live): one component and stylesheet per section (Hero, Intro, Transmission, LiveSatsangs, ForEveryone, Testimonials, JoinSection). `backdrop`: `paper` (default) or `mountains` (`?bg=mountains`): `data-backdrop` on <main>, which each section's CSS follows; the Hero takes `tone="mist"` there. All copy in `content.js`, each section with its own photo; the transmission steps name their emblems, a testimonial may be `featured` |
| `src/assets.js` | Every photo slot, with what belongs in it |
