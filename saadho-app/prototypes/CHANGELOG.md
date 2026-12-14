# Changelog

What changed in the saadho.org prototypes, newest first. Design studies live in
`../../saadho-animations`; changes there are listed where the site uses them.

## 2026-12-14: The page's last word, held at night (a study)

### Added
- **`ClosingMala`** (`components/program/closing/`), a second design of the closing call to
  compare with `ProgramClosing`, which stays the default (`?closing=mala`, or the new
  Closing row in the `?study=1` switcher). An inset sheet of the dark evening (bark, with the
  paper's grain) laid on the paper, so the painted footer's sky still follows bare paper. On
  it the practice's days are strung as a mala, one brush bead a day on a ring placed with CSS
  `sin()` / `cos()`; as it comes into view the beads are told one by one from the top,
  clockwise, then the flame at the centre is put down and lit, its light added to the dark.
  Beside it on a laptop (a container query), under it on a phone: the line, the note, the
  call, and how long is left before the deadline ("Registration closes in 37 days"), counted
  from the viewer's own today in the browser's words (`closingDays.js`, Intl's relative
  time) and gone once the day has passed. Reduced motion: the beads and flame fade in.
- `ProgramPage` takes the closing's design as `Closing` (default `ProgramClosing`);
  `study.js` lists the designs (`CLOSINGS`, `closingNameOf`).

### Content
- `closing.days: 42` and `closing.deadline: { on: '2027-01-20', label: 'Registration closes' }`
  (Prototype, pending editorial approval), drawn only by `ClosingMala`; `toClosing` checks
  them.

## 2026-12-14: Questions, and the page's last word

### Added
- **`FaqAccordion`** (`components/program/faq/`), the default design of `faq` (`?faq=plain`
  keeps the plain one): on the sand, between the schedule and the closing call on the paper.
  Each question is a centred line in the light serif between hairlines, and a button
  (`aria-expanded`, `aria-controls`; its folded answer `inert`) that unfolds its answer at the
  sheet's pace (`--unfold` / `--fold`): a grid row from 0fr to 1fr, so the height animates
  smoothly in every browser, Safari included, without measuring. A native `<details>` can't
  fold back smoothly there. The open question turns clay and a brush dab is put down between
  it and its answer; there is no plus or chevron, which a centred line can't carry evenly.
  The first answer starts open. Several may be open at once, so opening one never moves the
  question under the reader's finger. Reduced motion: the answer is there at once, and its
  words fade in. `FaqItem` is one question.
- **Links to a section of the page** in `RichText`: `{ text, section }` scrolls to that
  section (`lib/sectionJump.js`, `jumpToSection`) and never changes the address. The section
  navigator takes such a jump as if its own name had been chosen (the head lands under its
  bar, focus goes to the heading); without a navigator, the section is scrolled to under the
  header. `normalizeProgram` leaves the words of a link to a section that isn't on the page
  plain, and keeps a link's words if its address is missing.
- **`ProgramClosing`**, the program page's closing call: `ClosingCall` (which gains an
  optional `mark`, set over its line; without one it is unchanged) with the content's brush
  marker. The flame is lit as the close comes into view, and a lamp's light (`Lamplight`)
  comes up around it and breathes. The Invitation lit the diya; the close keeps its flame.
  It stays on the paper, so the painted footer's sky follows with no edge.

### Content
- `faq`: the eyebrow "Before you join", and the answer to "Where do I take part?" now links
  to the schedule on the page rather than to a local-time page that doesn't exist yet
  (Prototype, pending editorial approval).
- `closing.mark: 'flame'` (Prototype, pending editorial approval); `normalizeProgram` now
  checks the closing too (`toClosing`).

## 2026-12-14: How it will happen: the schedule, rows chosen

### Added
- **`Tabs`** (`components/Tabs.jsx`), shared site-wide: a choice between a few short options as
  plain words in one segmented row, the current one in a soft wash of clay (no bar, no wave)
  that fades from one option to the next, slowly. `role="tablist"` / `tab` / `tabpanel`,
  `aria-selected`, `aria-controls`, roving tabindex, arrow keys with Home and End; a single
  option draws its panel alone. Two to four fit at 320px, their words wrapping evenly.
- **Three schedule designs** (`components/program/schedule/`), same props as `SchedulePlain`:
  - **`ScheduleRows`** (Aesop's ruled rows): each session a centred block between hairlines,
    its name in the serif, its days on one line ("Sundays · 31 Jan, 7, 14, 21, 28 Feb"), then
    its time; under the tabs the batch's hour in Devanagari, written on between two brush
    strokes, and written anew when another batch is chosen.
  - **`ScheduleAgenda`** (Stitch's itinerary, Luma): led by the date, large in a column; under
    the title the 42 days as one brush stroke (`Ornament`'s new `stretch`), a drop at the
    opening and completion, a dab on each Sunday, drawn first day to last. On a laptop a
    timetable whose batches share its dates; on a 320px phone each date leads its session.
  - **`ScheduleBand`** (Stitch's dark toggle band): the toggle and the sessions on a night band
    (both batches sit in India's dark hours, before sunrise and after sunset), the current tab
    filled with clay, the hour written in gold in a lamp's breathing light; the notes after it
    on the paper.
- **Local time, in every design** (`ScheduleTime`, `localWhen` in `scheduleFormat.js`): for a
  viewer outside IST, their own time leads ("Fri 22 Jan, 8:00 – 9:30 PM your time"), its day
  said where it moves, IST beneath; worked out with Intl from the ISO dates and the zone's
  offset. "Check the time where you are" (`ScheduleNotes`) shows only while IST stands alone.
  Prototype: `?tz=<IANA zone>` previews another viewer (`viewerZoneOf`, `ViewerZoneContext`).
- On a laptop (`SCHEDULE_SPREAD`, `lib/breakpoints.js`), or with one batch, the batches stand
  side by side with no tabs, so nothing is hidden behind a choice.
- `.arrive` (`base.css`): words that replace others fade in (`@starting-style`); on a change of
  batch only the times and names that differ do, and the rest stays still.

### Changed
- The schedule's default is now **rows** (the client's choice): `SECTION_KINDS.schedule` is
  `ScheduleRows`, first in `STUDY.schedule`; plain, agenda and band stay for comparison
  (`?schedule=`).
- Schedule content: a session's `to` is optional; a batch may name its `lang` (Prototype: the
  browser's language picks the batch shown first, `useBatch`) and a Devanagari `tag` (draft,
  pending editorial approval: उषा dawn for Hindi, सन्ध्या dusk for English); `zone.yours`
  ("your time") and `batchesLabel` (for screen readers) default in `normalizeProgram`, which
  now also checks the zone's offset and sorts a session's dates.

## 2026-12-14: Thirty minutes, every day: path chosen

### Changed
- The steps section's default is now **path** (the client's choice): `SECTION_KINDS.steps` is
  `StepsPath`, first in `STUDY.steps`; plain, days and verses stay for comparison (`?steps=`).

## 2026-12-14: The section navigator

### Added
- **`SectionNav`** (`components/nav/section/`), on the program page: the header's second line.
  Once the hero has gone, the bar unfolds from the header's lower edge and names the section
  being read; it folds back into the header as you return to the hero, and away past the last
  section (the closing call and footer). Header and bar are then **one pane of glass with one
  tone**: the bar's pane reaches up under the header, whose own panes step back
  (`<html data-section-nav>`, `sectionNavDock.js`), so the frost runs on across the join with
  no seam and the one soft edge and shadow lie at the bar's foot; the tone (smoky over dark
  sections and the clay band, milky over paper) is sampled once, at the bar's lower edge, and
  the app gives it to the header (`useSectionNavTone`), both changing together at the
  header's pace. When the bar has folded away (`afterTransitions`), the header takes its
  glass and its own sampling back. Laptops with room: every name in one centred row on a
  slimmer bar (36px), in the small sans (`t-body-s`) and the quieter ink, so it reads as a
  local index beneath the site's navigation, the current one in clay. Phones, or a row that doesn't fit (measured, following
  `data-nav-layout`): the current name centred, between the brush divider's halves
  (`rule-left` · name · `rule-right`, mark `rules`, the default) or alone (`none`), the
  whole bar the button; tapping it unfolds a paper sheet of every name, centred as in the
  phone menu, the current one in clay. Open, header, bar and sheet are one cream sheet: the
  navigator's paper reaches up under the header, and the header's light turns with it at a
  sheet's pace (`<html data-section-nav-sheet="open|folding">`, `--tone-sheet-open`); folding,
  the sheet folds first, then the paper clears back to glass, as `.nav--folding` does
  (`--tone-sheet-fold`, `--tone-sheet-fold-delay`, now tokens the header uses too). The bar
  arrives as the header's sheet does: it unfolds (`--unfold`), then the words come slowly
  (`--dur-slow`) once it has mostly settled; leaving, the words fade first, then it folds
  (`--fold`). Names cross-fade softly as you read on. The bar's name and the sheet's rows both use
  `t-statement-s`, so a name has the same letterforms in each (the serif's optical size follows the size). Names
  change by a cross-fade, nothing slides. Choosing one scrolls the section's head to just
  below the bar (instantly under reduced motion; the address never changes) and moves focus
  to its heading; the sheet folds on Esc, a tap outside, focus leaving and scroll; ↑ ↓ Home
  End move through it. Reduced motion: the bar and sheet fade instead of unfolding.
  Hooks: `useCurrentSection` (the section across the bar's lower edge, IntersectionObserver),
  `useSectionNavLayout`, `useSectionSheet`, `useSectionJump` (names the section it is going
  to while gliding past the others).
- Content: `sectionNav` on `ProgramContent` (false off, true or `{ join, label }` on; left
  out, on for 4 sections or more) and `navLabel` per section (its short name there, else its
  title, shortened with an ellipsis where it must). Panchakshari's short names are drafts,
  pending editorial approval. `normalizeProgram` returns the navigator's props.
- An optional Join at the bar's end (laptops) or the sheet's foot (phones), off by default:
  `sectionNav: { join: 'Join' }` with the program's `cta`. Demo: `?sectionnav=join`.
- Prototype: `?sectionnav=0|1|join`, `?navmark=rules|none` (the content's `sectionNav.mark`),
  and their rows in the `?study=1` switcher.
- `--z-sectionnav` (under the phone menu and the header's sheets, which cover it);
  `useNavLayoutName()` (the header's layout decision, for script outside the header);
  `MoreLink` takes `--more-link-ink` / `--more-link-ink-deep` from a parent on a dark surface.
- `--glass-milky-sheen` / `--glass-smoky-sheen` and `--glass-milky-edges` /
  `--glass-smoky-edges`: the glass's sheen and edges, now shared by the header (same values)
  and the navigator's pane.

## 2026-12-14: Thirty minutes, every day, three designs

### Added
- Three designs of the steps section, after `plain` (still the default, `?steps=`), on the
  sand, each leading to the Great Night as a lit lamp.
  **path**: the steps on one centred axis (Journey's mountain light, Aman's itineraries), each
  at its brush marker under its time in small capitals (Day 1 · 23 Jan, Days 1 – 42,
  Sundays · 31 Jan – 28 Feb, 6 March); the last step's flame drawn larger and lit as soon as
  the path shows, then the path down to each step put down in brush dabs as the reader
  reaches it, like footsteps (`useWalk`). On a laptop the path runs across.
  **days**: the 42 days as a calendar of brush dots in weeks from Saturday 23 January, each
  week labelled by its date: Day 1's drop and the five Sundays in clay, and Mahashivratri's
  flame alone after the sixth week, lit at once while the days fill in toward it. The steps
  follow as its key, each title led by its marker; the calendar is said in words for screen
  readers. On a laptop the calendar and its key stand side by side.
  **verses**: numbered verses, Devanagari numbers (१ २ ३) written on large in clay as each is
  reached, brush dividers (rule-left · dot · rule-right) between; the last step set on a band
  of night (`data-nav="dark"`), with its flame lit in place of a number. On a laptop the
  verses before it stand in a row over the band.
- Steps content: an optional `span` ({ start, days }), and per step `on` (ISO dates) and `mark`
  (`dot` | `drop` | `flame`), checked by `normalizeProgram` (real dates only, a span of 1 to
  366 days, known markers). Panchakshari's (pending editorial approval): 42 days from
  23 January; Mahashivratri on Sat 6 March 2027, the night after Day 42 (Fri 5 March, the
  completion), as "42 days before Mahashivratri" counts. `scheduleFormat.js` exports `dateOf`.

## 2026-12-14: The mandala on gold

### Added
- **mandala-gold**, the client's choice for the mantra section and now the page default
  (`SECTION_KINDS.mantra`, first in `?mantra=`): the mandala on row's pale gold band, since
  the invitation above is already on clay. `MantraMandalaGold` sets `MantraMandala`'s new
  `tone` (`clay` | `gold`), which only swaps the colours the figure reads: syllables and ॐ in
  clay, sounds in ink, elements in clay, the bridge in the second ink, beads in ochre; no
  `data-nav="dark"`, so the header stays light glass. On a figure under 360px (phones at 390
  and less) its rings draw in a little, so the side readings keep a gutter's room inside the
  page's, and a long element wraps a little sooner.
- `Lamplight`'s `blend` (`lay` | `add` | `gild`), in place of `additive`: `gild` (overlay)
  makes the light a saturated gold heart on a pale ground.

### Changed
- The mandala (both tones) recites as the mantra is said: ॐ first, at the centre, its light
  coming up with it, then न म शि वा य clockwise from the top, one to a breath. The clay
  mandala's end state is pixel-identical to before.
- Row's Om light gilds its gold band instead of laying ochre on it, which read as a brown
  smudge.

## 2026-12-14: Five syllables, three designs

### Added
- Three designs of the mantra section, after `plain` (still the default, `?mantra=row|ladder|mandala`).
  Each glosses the name under the title on a ruled strip (`MantraTerms`: Panch · Akshar ·
  Naad, each word over its meaning, a spec sheet's line) and writes the syllables'
  Devanagari on in turn, one to a breath.
  **row**: the five side by side in one ruled row (Devanagari large in clay, the sound and the
  element under it), written left to right; then a second beat on a pale gold band from edge
  to edge, where ॐ is written large and the lamp's light comes up around it and breathes, over
  what Om is; the paragraph closes on the paper. Five always share one line (at 360 too);
  when a column's words can't fit (seven on a phone), `useOneRow` measures it and the row
  becomes two even rows (4 + 3).
  **ladder**: ॐ written and lit at the head, then a ruled row to each syllable about a centred
  axis (the Devanagari reaching to it from the left, so the five read down as the mantra in a
  column; the sound over the element to the right; a brush bead on the axis), chanted on from
  the top, after ॐ.
  **mandala**: on a band of clay (`data-nav="dark"`), ॐ at the centre of a ring of the
  syllables with a mala's beads between them and each reading outside the ring; recited round
  the ring from the top, the beads touched after each syllable, then ॐ written at the centre
  and the lamp's light added there (as the invitation's diya's) to breathe. Placed by angle
  with CSS `sin()` / `cos()`, so 3 or 7 sit as evenly as 5; sized by its own width (cqi).
  Reduced motion: the writing fades in over the same stretch, the beads fade in, the light
  comes up without breathing.
- `Lamplight` (`components/program/`): the lamp's light, taken out of `LampVoice` so the
  mantra's ॐ can be lit by the same pool (lamp, night and band look exactly as before:
  compared pixel for pixel).
- `--dur-syllable` (tokens): from one syllable of a mantra to the next as each is written on.

### Changed
- A mantra's syllables and its Om may carry `script`, their Devanagari (`MantraSection`);
  `normalizeProgram` keeps it. Panchakshari's are न म शि वा य and ॐ, pending editorial
  approval. `MantraPlain` doesn't show them and looks as before.
- `Invocation` takes `size` `xl` (the title's size) and `xxl` (the display's), for a syllable
  set as a figure, and a parent may pace it with `--invocation-write`; it is never
  letterspaced, even in a role whose Latin is tracked in.
- `SectionHead`'s `mark` may be a small figure as well as an ornament.

### Fixed
- `Invocation`'s writing mask cut off the top of a vowel sign that rises over the headline
  (शि in the invitation's ॥ ॐ नमः शिवाय ॥, and the list's words): the mask now has room for
  it, and the line sits where it did.

## 2026-12-14: What may open up in you, three designs

### Changed
- The list section's default is now **words** (the client's choice): `SECTION_KINDS.list` is
  `ListWords`, first in `STUDY.list`; plain, litany and deck stay for comparison (`?list=`).

### Added
- The band's diya now throws its light on the clay: `LampVoice`'s glow, added (screen) in
  pale cream-ochre through ochre so the terracotta warms toward amber around the flame, coming
  up as the flame catches and breathing as night's does (`LampVoice` gains `lit`, `additive`
  and `children`; lamp and night are unchanged).
- Three designs of the list section, after `plain` (still the default, `?list=litany|words|deck`):
  **litany**, the experiences recited on the sand: centred serif verses between hairlines,
  the first set larger as the lead, each closed by its number in Devanagari between dandas
  (॥ ३ ॥), as a shloka is; as the reader reaches a verse, its rule is drawn out from the axis
  and its words come up from the soft ink to the full (a fade under reduced motion).
  **words**, on the night surface: each experience led by its own Devanagari word in gold,
  written on as it comes into view, its sentence in cream under it, a brush dab (`dot`)
  between them; under the title the list's emblem is painted between the brush divider's
  halves (`rule-left`, `rule-right`). **deck**, one experience to a sheet of paper (grain, a
  fine edge with a rule printed inside it, flat) in a row that scrolls sideways and snaps,
  the next sheet's edge showing; each sheet paints its emblem and writes its word as it
  arrives; the closing words and the call are the last leaf; under the row a brush dab per
  leaf, lit while it shows, between two arrows. The row is focusable (arrow keys), works by
  touch and trackpad and never takes over the page's scroll; on a laptop three sheets fill
  the column. About one phone screen tall (582px at 390, 613px at 360).
- `useDeck` (`components/program/list/`): which sheets of a snapping row are in view, and a
  step for the arrows, watched with an IntersectionObserver on the row.

### Changed
- A list's items may be `{ text, tag?, emblem? }` as well as strings; `normalizeProgram`
  makes every item an object, and a list may name an `emblem` (`ListSection`, `ListItem`).
  Panchakshari's list gets its words, emblems and the lotus (`sadhana`), marked as pending
  editorial approval. `ListPlain` shows `item.text` and looks as before.
- `Invocation` takes `size` (`m`, or `l` for a single leading word) and `lang` (`sa`, or `hi`).

## 2026-12-14: Ornaments, drawn with the logo's brush

### Added
- `icons/Ornament` with `ornament.css`: the marks between and around words, in the same hand
  as the logo, the arrows and the bottom bar (saadho-animations `ornaments/build.py`, copied
  by `scripts/sync-ornaments.mjs`). Sign-off rules `rule-s` / `rule-m` / `rule-l` (48, 72,
  120px), a divider's halves `rule-left` / `rule-right` (56px, heavy beside the emblem), and
  `dot`, `drop` and `flame` markers. Optional `drawn` paints one on.

### Changed
- The band's sign-off under the closing line is the `rule-m` ornament (tapered, a touch
  fuller in the middle) in place of the uniform `InkLine`; `ink-line--rule` is gone from
  `brush-icons.css`.

## 2026-12-14: The invitation is chosen: band

### Changed
- The client chose **band** for the invitation: it is now the default design of `prose`
  (`SECTION_KINDS`, and first in the study). `plain`, `lamp`, `night` and `sacred` stay
  registered for comparison (`?study=1`, `?prose=`).
- The header turns smoky, with cream marks, while it passes over the clay band (the band is
  marked `data-nav="dark"`); before, it stayed milky with a pinkish tint.
- The band's closing line is signed off with the brush ink line (`InkLine`, new `ink-line--rule`
  style in `brush-icons.css`) in place of the logo's wave, which read as a smile.

## 2026-12-14: The invitation, three more letters

### Added
- Three new designs of the prose section, after the client found the last round too plain
  (`?prose=band|night|sacred`; `lamp` stays to compare). Each is the centred letter, and each
  lets Gurudev's words stand apart from the text around them, borrowing from the two Stitch
  concept pages while keeping our type, tokens and emblems:
  **band**, his words leave the paper onto a band of clay that runs edge to edge, in cream at
  the large statement size, with the emblem painted on above them and, under his name, the
  sacred line written on; **night**, the whole letter on the night surface (the Great Night),
  the diya's light stronger and wider around his words, ochre accents, and the letter signed
  off with the sacred line in place of the wave; **sacred**, on the paper with Stitch's
  ornaments: the sacred line over the head, the emblem between two hairlines under the title,
  and his words on a flat parchment sheet with a fine rule inside its edge, his name in clay.
- Optional `invocation` on a prose section: a short sacred line in Devanagari. The
  invitation's is the Panchakshari mantra, ॥ ॐ नमः शिवाय ॥ (pending editorial approval).
  `Invocation` sets it, written on from left to right (faded in under reduced motion).
- `--font-devanagari` (Noto Serif Devanagari, weight 300, loaded with the other faces; its
  files, about 65KB, are fetched only where such a line shows).
- `ProseLetter`: `surface`, `crown`, `mark` and `signOff`. `SectionHead`: `mark`. `LampVoice`:
  the lamp's voice, shared by lamp and night (lamp looks as it did). `Quote`: `--quote-name`.

### Removed
- The **portrait** and **pull** designs, the quote's `photo`, `Quote`'s `sign` and
  `PHOTOS.portrait` with its photo.

## 2026-12-14: The invitation, three letters

### Added
- Three designs of the prose section, to compare with the plain one (`?prose=portrait|lamp|pull`).
  All are a centred letter (`ProseLetter`): the opening line in the light serif, so it isn't
  read as the text below; the closing line signed off with a long, low stroke of the logo's
  wave. Each gives Gurudev's words their own element:
  **portrait**, a small portrait printed onto the paper beside his name, black and white, then
  colour blooming from his face; **lamp**, the passage's emblem (a diya) painted on above the
  words and a small pool of warm light that comes up around them and breathes, very slowly
  (stilled under reduced motion); **pull**, a magazine's pull quote, a size up between two
  hairlines, his name let into the lower one.
- Optional `photo` on a prose section's quote, and an optional `emblem` on the section. The
  invitation's emblem (`isht`, the diya) is a stand-in. `PHOTOS.portrait`: Gurudev's face,
  cropped from the listening photo.
- `Quote`: `align="center"` (the name between two lines, the lines balanced), `size="m"`,
  `sign` (something of the speaker's beside the name, in place of its line), and
  `--quote-line` to lengthen the lines. `SectionHead`: `introRole`.

## 2026-12-14: Program page sections, plain

### Added
- **The program page's content sections** (`components/program/`, copy in `panchakshari.js` from
  `ref/PNS_1.1 Updated.docx`): the invitation (prose), what may open up (list), the mantra,
  the rhythm (steps), the schedule and the questions (faq), between the hero and the closing
  call. Each kind is a plain, honest baseline for now: one centred column, no motion. A kind's
  component is looked up in a registry (`sections.js`), and every design of a kind takes the
  same props, so designs drop in one for another. Sections share a shell (`Section`: paper,
  sand or night surface, `data-nav="dark"` on night) and a head (`SectionHead`).
- `normalizeProgram` (`programContent.js`): checks the sections once, like `normalizeNav`.
- `RichText`: inline text with links, as the CMS sends it. `lib/content.js`: the helpers both
  checkers share (`normalizeNav` now uses them).
- Spacing tokens for sections (`--section-eyebrow-gap`, `-title-gap`, `-head-gap`, `-item-gap`,
  `-para-gap`) and `--measure`.
- Prototype: `?study=1` shows a switcher to scroll to each section and try its designs;
  `?<kind>=<variant>` picks one (`pages/program/study.js`).
- The FAQ's title is a draft ("Frequently asked questions"), pending editorial approval.

### Changed
- `--section-y` is 64px at its least on phones (was 80px): a trial, so a section's core fits one
  phone screen. It also shortens the closing call's padding there (below 800px wide).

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
