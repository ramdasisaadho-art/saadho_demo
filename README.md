# Saadho site prototypes and animation studies

This repository has two parts:

- **`saadho-animations/`**: studies for the Saadho site. Each is a plain HTML, CSS and JavaScript page with no build step. They cover the background, buttons, header, menus, logo, emblems and the Satsang page.
- **`saadho-app/prototypes/`**: the React prototype of the site (Vite). It has the real navigation and pages. See its own [README](saadho-app/prototypes/README.md).

## Running the demos

A Makefile at the top of the repository opens every demo in your browser:

```sh
make              # list the demos
make satsang      # open one (here, the latest Satsang page)
make app          # open the React prototype
make stop         # stop the servers this Makefile started
```

**Requirements:** macOS (the Makefile uses `open`), `python3` and `curl`. The React prototype also needs Node.

### How it works

- **The studies** are served from `saadho-animations/` at `http://127.0.0.1:5190`. A small Python server starts the first time you open a demo and keeps running, so later demos open at once.
- **The React prototype** uses the Vite dev server on `http://localhost:5180`. If one is already running, for example in another terminal or session, `make app` opens it. Otherwise it starts one in the background and runs `npm install` first if needed.
  - Vite allows only one dev server per project. If one is running on another port, open that one instead of starting a second.
- **`make stop`** stops only the servers the Makefile started itself. It never stops a dev server someone else is running.
- **Logs** for both servers are in `$TMPDIR/saadho-demos/`.

### Options

| Option | What it does | Example |
| --- | --- | --- |
| `Q` | Adds a query string, for the preview parameters each page offers (listed below) | `make satsang Q='?dusk=warm'` |
| `WITH` | Opens the page in a particular browser instead of the default | `make satsang WITH=Safari` |
| `PORT` | Port for the studies server (default 5190) | `make menu PORT=5191` |
| `APP_PORT` | Port for the React prototype (default 5180) | `make app APP_PORT=5181` |

### Without make

- **The studies** also work opened straight from disk: open any `saadho-animations/*/index.html` in a browser. Or serve them with `python3 -m http.server 5190 --directory saadho-animations`.
- **The prototype:**

```sh
cd saadho-app/prototypes
npm install
npm run dev        # http://localhost:5180
```

## The demos

### Himalaya background: `make background`

| Top of the page | At the footer |
| --- | --- |
| ![The Himalaya background at the top of the page: snow peaks above a sea of cloud](docs/screenshots/background.jpg) | ![The background at the footer: alpenglow over the ridges, and the ashram on the nearest hill](docs/screenshots/background-dusk.jpg) |

A painted mountain scene that sits behind a page.

- **The descent:** scrolling down is a slow descent. At the top you are among the snow peaks above a sea of cloud. Lower down, the deodar forest rises from below, and a light veil keeps text readable through the middle of the page.
- **The evening:** as the footer arrives, the light turns to an alpenglow. The sky pales to aqua over a band of rose, and the snow is lit peach and pink. The footer rises as the nearest hill, with the ashram on it and its lamp coming on.
- **Motion:** nothing moves by itself. The scene follows the scroll and is still when you stop. Where the browser supports scroll-driven animations, the browser runs the motion itself.
- **Reduced motion:** the scene holds still, and only the colour changes with the scroll.

Preview parameters:
- `?dusk=warm` ends in an amber evening instead of the alpenglow.
- `?k=0` shows the still view; `?k=0.6` a gentler descent.
- `?seed=3` draws different mountains.
- `?scroll=0.5` opens halfway down the page.
- `?bare` hides the sample text; `?nopanel` hides the control panel.

To use it on a page, load `background/himalaya-bg.js` and mark the footer with `data-hbg-footer`. The options are documented at the top of the script.

### Buttons: `make buttons`

![The buttons study: primary, text and tint buttons over a photograph and on the cream page](docs/screenshots/buttons.jpg)

Four buttons and a link, one family, in CSS only. They keep the header's small capitals, and hovering changes light and colour, never position. Each takes its movement from something already in Saadho:

- **Clay:** the primary button. A warm light comes up in the glaze, and the brush-drawn arrow leans forward.
- **Line:** the text button. Ink is drawn along its hairline, and pressing bends the line into the logo's lower wave.
- **Glass:** the Donate button. Its frosted pane brightens, and when it opens, clay pours in from the top.
- **You:** the account button, the bottom bar's You icon. Hover, and it bows.
- **More:** a quiet line with a link in it, as under the menus' lists.

Each button is shown over a photograph and on the cream page.

### Emblems: `make emblems`

![The emblems: the four yogas and the five fires on maroon cards](docs/screenshots/emblems.jpg)

Emblems drawn with the logo's brush:
- **The four yogas** (Gyan, Bhakti, Dhyan, Karma): each is the logo's drop and waves in a new arrangement.
- **The five fires** (Isht, Guru, Sadhana, Sangha, Seva): each holds the same flame.

Below them, **Other concepts** shows seven concept sheets for other directions, from 15 to 25 brush-drawn icons each, to compare with the drawn emblems. Open a sheet to see it full size; the arrow keys move between sheets. The originals are in `saadho-animations/assests/emblems/` (not committed); the page uses web copies in `emblems/concepts/`.

The page has dark and light themes, Replay and slow motion.
- `?at=900` freezes every card 900 ms into its animation.
- `?sheet=3` opens the viewer on the third concept sheet.

### Header: `make header`

![The header study over a photograph, with the review panel](docs/screenshots/header.jpg)

The site header and what happens when you hover the links, the rows in the drop-down sheet, Donate and the You (account) button.

Preview parameters:
- `?bg=cream` puts it on the cream page instead of over a photograph.
- `?cur=sangha` marks a different current page (`?cur=` for none).

### Logo: `make logo`

![The Saadho logo animations page](docs/screenshots/logo.jpg)

The Saadho logo, animated two ways: **Handwriting**, and **White → brand colour**.
- **Controls:** Replay, speed and loop.
- **Backgrounds:** Cream, Maroon, Night, Stone and Photo.
- **The SVGs:** the animated logo files are in `saadho-animations/logo/`, linked from the page.

### Mobile menu and bottom bar: `make menu`

![The mobile menu study: a phone with the Satsang page, the bottom bar's icons and the controls](docs/screenshots/menu.jpg)

The phone navigation, with a working phone on the left. Tap a tab to open its section panel, or Menu for everything else.
- **Icons:** every icon is drawn with the logo's brush. The menu icon is the mark's two waves, which cross to make the close icon.
- **Panels:** a tab's panel rises out of it as a ripple.
- **Controls:** choose whether the menu sits in a bottom bar or the header, and slow the motion down.

### Mobile menu demo: `make menu-demo`

<img src="docs/screenshots/menu-demo.jpg" alt="The menu demo on a phone, with the Satsang panel open over the page" width="300">

The phone page from the menu study on its own. Open it at phone size, or with the browser's device toolbar.

Preview parameters:
- `?panel=satsang` opens a panel (also `wisdom`, `sadhana`, `you`).
- `?nav=header` puts the menu in the header.
- `?slow=4` slows everything down.
- `?at=300` freezes the motion 300 ms after the tap.

### Satsang page

Three versions of the Satsang with Gurudev page, all over the Himalaya background. Each has the full content: what Satsang is, how the transmission works, the live satsangs, voices of seekers, and joining.

**v1: `make satsang-v1`.** The content laid over the mountains, with a card for joining.

![Satsang v1: the title and next Satsang over the mountains](docs/screenshots/satsang-v1.jpg)

**v2: `make satsang-v2`.** Larger photographs carry the page, and the background becomes atmosphere.

![Satsang v2: Gurudev's photograph beside the title](docs/screenshots/satsang-v2.jpg)

**v3: `make satsang-v3`, or `make satsang`.** The latest. It brings together:
- **From the app:** the Satsang page's type, buttons, schedule strip, testimonials and registration drawer.
- **From v2:** the background and the photographs.

The page ends in the alpenglow.

| Desktop | Footer | Phone |
| --- | --- | --- |
| ![Satsang v3 on desktop: Gurudev in the garden beside the title, the schedule strip below](docs/screenshots/satsang-v3.jpg) | ![The end of Satsang v3: the coming Sundays over the alpenglow](docs/screenshots/satsang-v3-dusk.jpg) | ![Satsang v3 on a phone](docs/screenshots/satsang-v3-phone.jpg) |

Preview parameters for v3:
- `?now=2026-12-13T08:10+05:30` shows the page at that moment: during the live satsang, or once the doors open at 7:30.
- `?register` opens the registration drawer. Add `&step=otp`, `&step=details` or `&step=done` for its later steps.
- `?k=0` shows the still view.
- `?all` shows every section as already arrived.
- `?dusk=warm` ends in the amber evening.

### Site plan: `make site-plan`

![The site plan: every page grouped into phases](docs/screenshots/site-plan.jpg)

Reference: every page, drawer and pop-up of the public site and My Sadhana Space, grouped into the phases they will be built in.

### React prototype: `make app`

![The React prototype: the site's navigation over the Satsang page](docs/screenshots/app.jpg)

The site in React, in `saadho-app/prototypes/`, with the real header, navigation and pages. Its photos come from `saadho-app/assests/`. See its [README](saadho-app/prototypes/README.md) for the structure.

## Other files

- **`saadho-animations/tools/brush.py`:** the brush engine behind the icons and emblems. A stroke is a centre line plus a weight profile, so the shapes read as the same hand as the logo.
- **`saadho-animations/ref/`:** reference material, including the site plan above.
- **`docs/screenshots/`:** the pictures in this README.
