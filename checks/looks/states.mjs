// The list of looks to record. Plain data: capture.mjs reads it, nothing here runs a browser.
//
// A state is:
//   name     unique, becomes the file name  (<name>@<width>.png)
//   page     key of PAGES below (which address to open)
//   widths   viewport widths to record it at
//   query    extra address parameters (merged over BASE_QUERY): { user: 1, tz: '...' }
//   steps    things to do after the page has loaded, in order (see STEP KINDS)
//   shot     what to record: 'viewport' (what is on screen) or a selector (that element, cropped)
//   share    states with the same share key, page, width and query are taken from ONE loaded page
//            (used for the section crops: load and scroll the page once, then crop each section)
//   motion   true = leave animations on (default: reduced motion, so nothing moves)
//   prep     'full' (scroll through the whole page first, so everything has arrived; default for crops)
//            or 'light' (just load; for what is on screen only)
//
// STEP KINDS (selectors are Playwright selectors: css, text=..., role=..., :has-text(), >> nth=2)
//   { click: sel }   { hover: sel }   { key: 'Escape' }   { fill: [sel, text] }
//   { scrollTo: sel | number, by: px }   (puts the element's top `by` px below the top of the screen)
//   { waitFor: sel }   { wait: ms }   { clickAll: [sel, sel, ...] }

export const WIDTHS = [360, 390, 768, 1024, 1440];
export const PHONES = [390, 768]; // compact navigation: phone menu and bottom bar (below 1024px)
export const LAPTOPS = [1280, 1440]; // the full header (at 1024 the links don't fit, so it is the compact one)
export const COMPACT_ALL = [390, 768, 1024];

// The same pretend moment for everything: Wed 16 Dec 2026, 10:00 IST (no satsang is on)
export const NOW = '2026-12-16T10:00:00+05:30';
export const BASE_QUERY = { now: NOW, user: '0' };

export const PAGES = {
  mahashivratri: {
    route: 'programs/mahashivratri',
    sections: ['why-this-night', 'the-night', 'in-the-grace-of-shiva', 'inner-preparation', 'registration', 'glimpses', 'faq'],
  },
  panchakshari: {
    route: 'programs/panchakshari',
    sections: ['invitation', 'mantra', 'what-opens', 'rhythm', 'night', 'voices', 'schedule', 'faq'],
  },
  satsang: { route: 'satsang', sections: [] },
};

const states = [];
const add = (s) => states.push({ query: {}, steps: [], ...s });

// ───────────────────────── every part of every page, each its own crop ─────────────────────────
for (const [page, { sections }] of Object.entries(PAGES)) {
  const share = 'parts';
  add({ name: `${page}--hero`, page, widths: WIDTHS, shot: 'main > :first-child', share });
  for (const id of sections) add({ name: `${page}--${id}`, page, widths: WIDTHS, shot: `main #${id}`, share });
  if (page !== 'satsang') add({ name: `${page}--closing`, page, widths: WIDTHS, shot: 'main > :last-child', share });
  add({ name: `${page}--footer`, page, widths: WIDTHS, shot: 'footer', share });
}

// ───────────────────────────────── the header ─────────────────────────────────
for (const page of Object.keys(PAGES)) {
  add({ name: `${page}--header-top`, page, widths: [390, 1440], shot: 'viewport', prep: 'light' });
}
const scrolled = (name, page, id, widths) =>
  add({ name, page, widths, shot: 'viewport', prep: 'light', steps: [{ scrollTo: `main #${id}`, by: 60 }, { wait: 400 }] });
scrolled('header-scrolled-over-dark', 'mahashivratri', 'why-this-night', [390, 1440]);
scrolled('header-scrolled-over-light', 'mahashivratri', 'inner-preparation', [390, 1440]);
scrolled('panchakshari--header-scrolled-over-dark', 'panchakshari', 'night', [390, 1440]);
scrolled('panchakshari--header-scrolled-over-light', 'panchakshari', 'invitation', [390, 1440]);

const panel = (label) => `.nav__links a.nav__link:has-text("${label}")`;
for (const label of ['Programs', 'Teachings']) {
  add({
    name: `header-panel-${label.toLowerCase()}`, page: 'mahashivratri', widths: LAPTOPS, shot: 'viewport', prep: 'light',
    steps: [{ hover: panel(label) }, { wait: 900 }],
  });
}
add({ name: 'header-panel-programs-scrolled', page: 'panchakshari', widths: LAPTOPS, shot: 'viewport', prep: 'light',
  steps: [{ scrollTo: 'main #rhythm', by: 60 }, { wait: 300 }, { hover: panel('Programs') }, { wait: 900 }] });
add({ name: 'header-donate-hover', page: 'mahashivratri', widths: LAPTOPS, shot: 'viewport', prep: 'light',
  steps: [{ hover: '.nav__donate' }, { wait: 900 }] });
add({ name: 'header-signin-card', page: 'mahashivratri', widths: LAPTOPS, shot: 'viewport', prep: 'light',
  steps: [{ hover: '.nav__signin' }, { wait: 900 }] });
add({ name: 'header-signin-card-phone', page: 'mahashivratri', widths: COMPACT_ALL, shot: 'viewport', prep: 'light',
  steps: [{ click: '.nav__signin' }, { wait: 900 }] });
add({ name: 'header-account-card', page: 'mahashivratri', widths: LAPTOPS, query: { user: '1' }, shot: 'viewport', prep: 'light',
  steps: [{ hover: '.nav__avatar' }, { wait: 900 }] });
add({ name: 'header-account-card-phone', page: 'mahashivratri', widths: COMPACT_ALL, query: { user: '1' }, shot: 'viewport', prep: 'light',
  steps: [{ click: '.nav__avatar' }, { wait: 900 }] });
add({ name: 'header-signed-in', page: 'panchakshari', widths: [390, 1440], query: { user: '1' }, shot: 'viewport', prep: 'light' });

// ───────────────────────────── the phone menu and the bottom bar ─────────────────────────────
const openMenu = [{ click: '.tabbar >> text=Menu' }, { waitFor: '.menu__root.is-shown' }, { wait: 900 }];
const level = (label) => [...openMenu, { click: `.menu__section:has-text("${label}")` }, { wait: 900 }];
add({ name: 'menu-root', page: 'mahashivratri', widths: PHONES, shot: 'viewport', prep: 'light', steps: openMenu });
add({ name: 'menu-programs', page: 'mahashivratri', widths: PHONES, shot: 'viewport', prep: 'light', steps: level('Programs') });
add({ name: 'menu-teachings', page: 'mahashivratri', widths: PHONES, shot: 'viewport', prep: 'light', steps: level('Teachings') });
add({ name: 'menu-signin', page: 'mahashivratri', widths: PHONES, shot: 'viewport', prep: 'light',
  steps: [...openMenu, { click: '.menu__account' }, { wait: 900 }] });
add({ name: 'menu-account', page: 'mahashivratri', widths: PHONES, query: { user: '1' }, shot: 'viewport', prep: 'light',
  steps: [...openMenu, { click: '.menu__account' }, { wait: 900 }] });
add({ name: 'menu-root-signed-in', page: 'mahashivratri', widths: [390], query: { user: '1' }, shot: 'viewport', prep: 'light', steps: openMenu });

for (const page of Object.keys(PAGES)) {
  add({ name: `${page}--bottom-bar`, page, widths: [360, 390, 768, 1024], shot: 'viewport', prep: 'light' });
  add({ name: `${page}--bottom-bar-scrolled`, page, widths: [390], shot: 'viewport', prep: 'light',
    steps: [{ scrollTo: 900 }, { wait: 500 }] });
}
for (const label of ['Programs', 'Teachings']) {
  add({ name: `bottom-bar-card-${label.toLowerCase()}`, page: 'mahashivratri', widths: PHONES, shot: 'viewport', prep: 'light',
    steps: [{ click: `.tabbar__item--pages:has-text("${label}")` }, { wait: 1200 }] });
}
add({ name: 'panchakshari--bottom-bar-card-programs', page: 'panchakshari', widths: [390], shot: 'viewport', prep: 'light',
  steps: [{ click: '.tabbar__item--pages:has-text("Programs")' }, { wait: 1200 }] });

// ───────────────────────────────── Satsang forms ─────────────────────────────────
const FORM_WIDTHS = [390, 1440];
const person = (panel) => [
  { fill: [`#${panel}-name`, 'Asha Rao'] },
  { fill: [`#${panel}-email`, 'asha@example.com'] },
  { fill: [`#${panel}-phone`, '9876543210'] },
  { fill: [`#${panel}-city`, 'Pune'] },
];
const JOIN = '#satsang-join-panel';
const ASK = '#satsang-ask-panel';
const openJoin = [{ click: 'main .btn:has-text("Join on Sunday")' }, { waitFor: `${JOIN}[open]` }, { wait: 1500 }];
const openAsk = [{ click: 'main .btn:has-text("Ask Gurudev")' }, { waitFor: `${ASK}[open]` }, { wait: 1500 }];
const question = { fill: [`${ASK} textarea[name=question]`, 'How do I keep my practice steady when life is busy?'] };
const next = (panel) => ({ click: `${panel} button[type=submit]` });
add({ name: 'satsang--hero-only', page: 'satsang', widths: FORM_WIDTHS, shot: 'viewport', prep: 'light' });
add({ name: 'satsang--join-open', page: 'satsang', widths: FORM_WIDTHS, shot: 'viewport', prep: 'light', steps: openJoin });
add({ name: 'satsang--join-errors', page: 'satsang', widths: FORM_WIDTHS, shot: 'viewport', prep: 'light',
  steps: [...openJoin, next(JOIN), { wait: 1200 }] });
add({ name: 'satsang--join-filled', page: 'satsang', widths: FORM_WIDTHS, shot: 'viewport', prep: 'light',
  steps: [...openJoin, ...person('satsang-join-panel'), { wait: 400 }] });
add({ name: 'satsang--join-done', page: 'satsang', widths: FORM_WIDTHS, shot: 'viewport', prep: 'light',
  steps: [...openJoin, ...person('satsang-join-panel'), next(JOIN), { waitFor: `${JOIN}-done:not([hidden])` }, { wait: 2000 }] });
add({ name: 'satsang--ask-open', page: 'satsang', widths: FORM_WIDTHS, shot: 'viewport', prep: 'light', steps: openAsk });
add({ name: 'satsang--ask-empty-question', page: 'satsang', widths: FORM_WIDTHS, shot: 'viewport', prep: 'light',
  steps: [...openAsk, next(ASK), { wait: 1000 }] });
add({ name: 'satsang--ask-details', page: 'satsang', widths: FORM_WIDTHS, shot: 'viewport', prep: 'light',
  steps: [...openAsk, question, next(ASK), { wait: 2000 }] });
add({ name: 'satsang--ask-details-errors', page: 'satsang', widths: FORM_WIDTHS, shot: 'viewport', prep: 'light',
  steps: [...openAsk, question, next(ASK), { wait: 2000 }, next(ASK), { wait: 1000 }] });
add({ name: 'satsang--ask-done', page: 'satsang', widths: FORM_WIDTHS, shot: 'viewport', prep: 'light',
  steps: [...openAsk, question, next(ASK), { wait: 2000 }, ...person('satsang-ask-panel'), next(ASK),
    { waitFor: `${ASK}-done:not([hidden])` }, { wait: 2000 }] });

// ───────────────────────── FAQ, carousels, schedule ─────────────────────────
const CH = [390, 1440];
for (const page of ['mahashivratri', 'panchakshari']) {
  add({ name: `${page}--faq-third`, page, widths: CH, shot: 'main #faq', steps: [
    { scrollTo: 'main #faq', by: 0 }, { click: 'main #faq .faq-ask__chip >> nth=2' }, { wait: 1200 }] });
}
const twice = (sec, next) => [{ scrollTo: `main #${sec}`, by: 0 }, { click: next }, { wait: 900 }, { click: next }, { wait: 1200 }];
add({ name: 'panchakshari--what-opens-next-twice', page: 'panchakshari', widths: CH, shot: 'main #what-opens',
  steps: twice('what-opens', 'main #what-opens button[aria-label="Next"]') });
add({ name: 'panchakshari--voices-next-twice', page: 'panchakshari', widths: CH, shot: 'main #voices',
  steps: twice('voices', 'main #voices button[aria-label="Next"]') });
add({ name: 'mahashivratri--glimpses-next-twice', page: 'mahashivratri', widths: CH, shot: 'main #glimpses',
  steps: twice('glimpses', 'main #glimpses button[aria-label="Next"]') });
add({ name: 'panchakshari--schedule-other-batch', page: 'panchakshari', widths: CH, shot: 'main #schedule',
  steps: [{ scrollTo: 'main #schedule', by: 0 }, { click: 'main #schedule [role=tab][aria-selected=false]' }, { wait: 1200 }] });
add({ name: 'panchakshari--schedule-new-york', page: 'panchakshari', widths: CH, query: { tz: 'America/New_York' }, shot: 'main #schedule',
  steps: [{ scrollTo: 'main #schedule', by: 0 }, { wait: 600 }] });
add({ name: 'panchakshari--mantra-second-syllable', page: 'panchakshari', widths: CH, shot: 'main #mantra',
  steps: [{ scrollTo: 'main #mantra', by: 0 }, { click: 'main #mantra button.mantra-mandala__pick >> nth=1' }, { wait: 1500 }] });

// ───────────────────────── motion ON, after everything has settled ─────────────────────────
for (const [page, ids] of [['mahashivratri', ['the-night', 'faq']], ['panchakshari', ['faq']]]) {
  add({ name: `motion--${page}--hero`, page, widths: CH, shot: 'main > :first-child', motion: true, prep: 'light', settle: 6000 });
  for (const id of ids) add({ name: `motion--${page}--${id}`, page, widths: CH, shot: `main #${id}`, motion: true, settle: 4000,
    steps: [{ scrollTo: `main #${id}`, by: 0 }] });
}

export const STATES = states;
