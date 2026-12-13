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
- `?bg=paper` previews the Satsang page on plain paper. By default the Himalaya backdrop descends from the snow peaks to the deodar forest as you scroll and ends at dusk above the ashram. Use `?dusk=alpenglow` for the rose evening.

## Where things are

| Path | What |
| --- | --- |
| `src/styles/tokens.css` | Colours (incl. `--mist`, the air photos dissolve into: the paper, or the mountains' sky), type, radii, shadows, layout (`--nav-h`, `--tabbar-h`, `--pair-gap`), motion (incl. `--dur-release` and the menu's `--ripple-*`). Start here to change the look. |
| `src/styles/base.css` | Reset, type roles (`.t-label`, `.t-statement`…), layout helpers, page-level rules |
| `src/styles/motion.css` | Motion shared across components (registered custom properties like `--bloom`). Reduced motion: one policy in `base.css` + the `--motion` token (nothing travels; fades stay); wipes say what they do instead in their own CSS |
| `src/brand/` | Logo + mark as SVG (traced from the PNG), favicon |
| `src/components/nav/` | Header: still, only its light changes (laptops: logo · links · Donate · Sign in / you; phones: logo · ☰). `header/`: `Navbar.jsx` composes `NavSections`, `SectionPanel`, `DonateMenu`, `AccountMenu` / `SignInMenu` (in a `DropCard`), `MenuButton` and `PulseEcho` (a mark's cream twin); state in `useNavMenus` (what's open), `useNavSheet` (how the sheet moves), `useAccountSwap` (signing in/out); each part has its own CSS. `menu/`: the full-screen menu that opens as a ripple (`MenuOverlay.jsx` shell, `MenuRoot`, `MenuLevel`, `MenuLevels`, `MenuPulse`, `menu.css`, `ripple.js`); between levels the section you tap travels up to head its level and back, and Donate opens with a pulse, a wave of clay from its pill with the paper close behind (`useMenuSteps`, `MenuPulse`), while the header's logo and ☰ turn cream exactly where the clay passes beneath them (`usePulseMarks`, `PulseEcho`). `tabbar/`: the phone bottom bar (not on a phone on its side, where the screen is too short; what must stay clear of it reads `--tabbar-room`, 0 where there's no bar). **Content** (sections, their pages and photos, Donate, Live, bottom-bar shortcuts, My Sadhana Space and its pages, the sign-in words, footer columns): one object in `navData.js`, in the shape the CMS will send. `navContent.js` checks it (`normalizeNav`: never throws; references may use a key as written or as made safe) and `NavContentProvider` (in `App.jsx`) shares it, so the header, phone menu, bottom bar and footer all follow one edit. Components read it with `useNavContent()`, never by importing the data. |
| `src/components/unfold/` | Native dialog and its reversible paper animation |
| `src/components/fields/` | Shared contact fields, ink lines, and validation |
| `src/components/satsang/` | `SatsangStrip` (the next Satsang as four facts; `arrive`: its hairline drawn, then the facts one after another), `NextSatsangCard` (reuse on Home + My Sadhana Space), `JoinPanel` and `AskPanel` (shared by the hero and closing invitation) |
| `src/components/` | `Button` (incl. `tint`, Donate's pill; `pour` / `poured`: clay pouring into it behind the logo's wave, shared by the header and the phone menu), `Avatar` (a person in a clay circle; `pressable`: the "you" circle that bows, squashes and soaks up ink, the same in the header and the phone menu), `BloomPhoto` (black-and-white photo printed onto the paper that blooms into colour; fetched only once asked for, `load`; on a page, `inView`: blooms once as it scrolls into view), `ArrowList` (rows whose brush arrow is drawn on as you hover), `MoreLink` (a quiet line with a link in it), `FactLine` (facts in a row with dots between; where a narrow screen breaks the row the dot at the break is left out), `SignOutButton` (the door and its words, header card and phone menu), `icons/BrushIcons` (the brush-drawn arrow, ink line, Sign out door and You figure; `scripts/sync-brush-icons.mjs` copies them from saadho-animations; every arrow leans the same way, set by `--lean` / `--push`), `icons/Emblem` (the four yogas and five fires drawn with the logo's brush, painted on stroke by stroke, then lit: as they come into view, when the parent says (`drawn`), or by the scroll as part of a held scene (`scroll`); `ghost` shows the under-drawing first; `scripts/sync-emblems.mjs` copies them from saadho-animations/emblems), `Photo` (shows a labelled placeholder until a photo exists), `Quote` (someone's words and their name after a short line, `s` or `l`; `marks` adds quotation marks; `read` lights each sentence as it is read; `arrive` brings a voice up into the light as you reach it), `Footer` |
| `src/components/backdrop/` | `useHimalayaBackdrop` (sets a page in the Himalayas; its code is fetched only when asked for) and `himalayaBg.js`, the scene itself, copied from saadho-animations/background by `scripts/sync-himalaya.mjs`. A section marked `data-hbg-night` brings night over the scene as it passes: the land turns to its evening, then darkens into silhouette (shaded, not painted over) and lifts again; `--hbg-night-fall` / `--hbg-night-lift` on the section move it against its edges |
| `src/lib/` | `hooks.js` (scroll, surface, media query, reveal, in-view, and `useFocusCount`: how many items of a list have crossed a focus line, which held scenes follow; it and `useSurfaceUnder` watch with IntersectionObserver, so nothing is measured while scrolling…), `breakpoints.js` (breakpoints script needs, mirroring the CSS), `motion.js` (wait for CSS motion to finish instead of mirroring its timings), `replay.js` (play a data-* flagged CSS animation once, again from the start on each tap), `cx.js` (class names), `satsang.js` |
| `src/lib/satsang.js` | Next Satsang date, language by Sunday-of-month, countdown, viewer's local time |
| `src/pages/satsang/` | Satsang page (not live): one component and stylesheet per section, a walk through scenes. **Hero**: opens on pure mist (waiting, at most a second, for the photo and the title's font); Gurudev clears out of it, then the title comes into focus word by word, the lede, the calls and the facts; scrolling away, each line fades as it passes under the header and Gurudev recedes into the cloud. **Intro**: a card held over the scene while its lines come into focus one by one (nothing waits greyed out); the borrowed layers thin into mist and "They are not you." surfaces in their place; beneath, the drop (Dhyan) is painted in and lit, with "Underneath, you are very pure." **Transmission**: dusk rises from below like the Earth's shadow (gold, rose, ember, night) and dawn returns the same way, a sky fixed over the screen that carries the header's dark marker (in the mountains the land itself goes into the night, `data-hbg-night`, and this sky only brings the hall's dark, within it); the quote lights sentence by sentence; one scene held while the three steps pass, its photo and light changing with each, their emblems painted where the thread arrives. **LiveSatsangs**: the photo held beside the words, out of the morning mist; the statement lit word by word; the wishes' emblems painted. **ForEveryone**: one screen held while "Satsang is for…" is finished by each person, a photo for each, then "everyone". **Testimonials**: the voices come to light as you reach them, beside a held photo that turns with them and moves a little, in its own way (a pan, a push in, a pull back), as you read. **JoinSection** closes. Phones held upright (and tablets) stack each section, photo above words; a phone on its side, wide and short, keeps the laptop's side-by-side layouts, and held scenes never ask for more height than its screen. Scroll-driven light is CSS (`animation-timeline`) with still fallbacks; which step is held comes from `useFocusCount`. All copy, photos and emblems in `content.js`. `backdrop` defaults to `mountains`. `?bg=paper` selects `paper`. The `data-backdrop` attribute on <main> sets the mist and section styles. |
| `src/assets.js` | Every photo slot, with what belongs in it |


### Satsang panels

The hero and the closing invitation open the same Join on Sunday and Ask Gurudev panels.
Each sheet folds back into the button that opened it. The panels share a contact draft in
memory while the Satsang page is mounted. Both Join buttons lead to the live page when
the doors open.

`src/pages/satsang/panelPrototype.js` simulates submissions locally and provides a
placeholder invite. The study’s draft panel copy is in `src/pages/satsang/content.js`.
