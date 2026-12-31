# Looks: picture-by-picture check that two versions of the site look the same

It takes screenshots of the website in many states (every section of every page, the menus, the
forms, the carousels…) at five screen widths, then compares two sets of screenshots pixel by pixel.
The old React app was recorded first (`old-a`). After the port to Astro, record the new site and
compare it with that.

Use `/opt/homebrew/bin/node` (the shell's own `node` is broken on this machine). Run everything
from the repo root.

## Record

```
node checks/looks/capture.mjs --style old --base http://localhost:5180 --out old-a
node checks/looks/capture.mjs --style new --base http://localhost:4321 --out new-a
```

* `--style old`: the old app's addresses (`/?now=…&user=0#/programs/mahashivratri`).
  `--style new`: the new site's (`/programs/mahashivratri?now=…&user=0`).
* `--base`: where the site is running. `--out`: the name of this recording.
* `--only <text>`: record just the states whose key contains it (it is a regular expression), e.g.
  `--only "^satsang--"` or `--only "faq.*@390"`. A key is `<state name>@<width>`, like
  `mahashivratri--hero@390`. Other states already in that recording are kept.
* `--passes 1`: one load of each page instead of two (about half the time; see below).
* `--workers N`: how many pages at once (default and most: 6).

Pictures go to `checks/.shots/<out>/<state>@<width>.png`, with a `facts.json` beside them: for each
state, the size of the thing shot, the text that is visible in it, and any console errors, page
errors or failed requests. `checks/.shots/` is not committed.

## Compare

```
node checks/looks/compare.mjs old-a new-a
node checks/looks/compare.mjs old-a new-a --only "satsang--"
```

One line per state that differs: how much of the picture (percent of pixels), a change of size, a
change of text, new or missing console errors. Then a summary. The exit code is 1 if anything
differs, 0 if nothing does. `checks/.shots/report.html` shows before / after / diff side by side for
the states that differ (open it in a browser); the red in a diff is where pixels changed.

`--threshold 0.1` ignores the faintest colour differences (default 0: any change counts).

## What is recorded (`states.mjs`)

A plain list: edit it to add or drop a state. Each state has a name, a page, the widths, an address
query, optional steps (click, hover, key, fill, scroll) and what to shoot.

* every section of every page, plus hero, closing call and footer, each as its own crop (the fixed
  header and bottom bar are hidden for these), at 360, 390, 768, 1024 and 1440
* the header at the top and scrolled (over a light and a dark section), the Programs and Teachings
  panels, Donate, sign-in and account cards, the phone menu at every level, the bottom bar and its cards
* the Satsang forms (Join and Ask, every step), at 390 and 1440
* the FAQ with the third question picked, each carousel two steps on, the schedule's other batch
  and as seen from New York
* a few states with motion left on (hero, flow, FAQ), shot after everything has settled

## Why the pictures are repeatable

Same viewport height (900), pixel ratio 1, `en-IN`, Asia/Kolkata, `now=2026-12-16T10:00:00+05:30`,
reduced motion on (except the motion states). On top of that, from the test side only:

* the browser's clock is held still (the site counts down to the next Satsang from the real clock,
  so "in 3 days, 22 hours" would otherwise change by the hour)
* text is drawn the same way every time (no sub-pixel text, no hinting): otherwise a text layer that
  happens to be promoted by the browser changes its edges
* every declared font is loaded, the page is scrolled through once so things that arrive on scroll
  have arrived, and each shot waits for images, running animations and scroll-driven drawing
* a picture is only kept when two in a row agree
* each page is loaded twice and a state is kept only if both loads agree; if they don't, it is taken
  again (up to four more times) until two agree. Without this a few states (the Mahashivratri
  carousel finding its first card, the FAQ's answer card mid-flight) come out differently from run
  to run when the machine is busy.

If a state still comes out differently from run to run, `facts.json` marks it `"unstable": true`.

## How long it takes

About two to three minutes when the machine is quiet (six pages at once, two loads each); roughly
half that with `--passes 1`. When other things are using the machine it can take twice as long.
