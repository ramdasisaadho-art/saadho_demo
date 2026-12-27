/*
  The pages of the site and the parts they are made of, in the order one meets them: what the playground's list says, and
  the maps. It names no piece: a piece says which part it was made for (`part: ['talks/card']`), and a part without a piece isn't listed.

    { page: { name, address, says, isAt, parts: { part: {
        name     what one calls it
        about    what it is, in one line
        at       where it stands: a selector on the page, the first of it that is to be seen
        seen     when it is seen, where that isn't at first: 'at a press on “Share”';  scroll: how far down, px;  opens: what is pressed for
                 it, a selector;  address: another than the page's
        study    where its designs are among the studies': 'talks.card' (studies/designs.js)
        site     what stands there on the site, where that is none of its pieces: 'three rows that open'
    } } } }
*/
export const PAGES = {
  talks: {
    name: 'Talks',
    address: '/talks',
    isAt: /^\/talks(\/on\/.*)?$/,
    parts: {
      subjects: { name: 'Row of subjects', about: 'The subjects under the search, and how the chosen one lights.', at: '.bead-row__beads', study: 'talks.tags' },
      'all-subjects': { name: 'All subjects, opened', about: 'What opens at a press on “Every subject”.', at: '.tags-beads__places', opens: '.search-rise__every button', seen: 'at a press on “Every subject”' },
      newest: { name: 'Newest talk, large', about: 'The first film over the list, and how much it says of itself.', at: '[data-part="card"] .face--lead, [data-part="card"] article' },
      card: { name: 'Card in the list', about: 'One talk among the others: closed, and as it opens.', at: '[data-part="card"] .card-details:not(.face--lead)', study: 'talks.card' },
      'play-sign': { name: 'Play sign on a film', about: 'The round sign in the corner of a film’s picture.', at: '[data-part="card"] .film__sign' },
      foot: { name: 'Foot of the list', about: 'How one goes on to older talks.', at: '.foot-rests, .more-foot', study: 'talks.more' },
      pill: { name: 'Search pill in header', about: 'What stays at the top once one has scrolled, and its search field.', at: '.pebble__edge', seen: 'after scrolling', scroll: 1500, study: 'talks.bar' },
      found: { name: 'Search result', about: 'One talk that a search found, and what in it matched.', at: '[data-part="found"] article', seen: 'while searching', address: '/talks?q=anger', study: 'talks.found' },
      change: { name: 'From list to results', about: 'How the films give way to what was found.', at: '[data-part="found"]', seen: 'while searching', address: '/talks?q=anger' },
    },
  },
  talk: {
    name: 'One talk',
    address: '/talks/the-mask-has-become-your-identity',
    isAt: /^\/talks\/[^/]+$/,
    parts: {
      over: { name: 'When the video is over', about: 'What lies on the film once it has been watched to its end.', at: '[data-part="end"]', seen: 'at the video’s end', study: 'talk.end' },
      'play-sign': { name: 'Play sign on a film', about: 'The round sign in the corner of a film’s picture.', at: '[data-part="end"] .film__sign' },
      about: { name: 'Title and what it is about', about: 'What stands under the video: before it plays, and while he speaks.', at: '[data-part="about"]', study: 'talk.about' },
      share: { name: 'Share', about: 'The menu that opens at “Share”.', at: '.share-panel.is-open', opens: '.talk-tool + .talk-tool', seen: 'at a press on “Share”' },
      reading: { name: 'Reading what is said', about: 'The film and his words, over the valley.', at: '.reading.is-open', opens: '[data-part="read"] button', seen: 'at a press on “Read what is said”', study: 'talk.read' },
      'play-ring': { name: 'Play and pause ring', about: 'Plays and pauses while one reads in the evening. Its bead goes round once in a talk.', at: '.reading .play-ring', opens: '[data-part="read"] button', seen: 'while reading' },
      after: { name: 'After the talk', about: 'What leads on at the page’s end.', at: '[data-part="next"]', study: 'talk.next', site: 'three rows that open' },
      signs: { name: 'Signs of YouTube, WhatsApp …', about: 'In the footer, and in the share menu.', at: '.footer-links__social' },
    },
  },
  satsang: {
    name: 'Satsang',
    address: '/satsang',
    isAt: /^\/satsang/,
    parts: {
      form: { name: 'Form that opens', about: 'The sheet that unfolds from a button and folds back into it.', at: '.hp__card', opens: '#main .btn', seen: 'at a press on a button' },
    },
  },
  program: {
    name: 'Programs',
    address: '/programs/mahashivratri',
    isAt: /^\/programs\//,
    parts: {
      price: { name: 'Price', about: 'The amount at the last step of joining.', at: '.process-figure' },
    },
  },
  every: {
    name: 'Every page',
    says: 'Header, footer, buttons and signs, seen here on the Satsang page',
    address: '/satsang',
    parts: {
      button: { name: 'Button', about: 'Something to do.', at: '#main .btn--primary' },
      'word-button': { name: 'Small words to press', about: '“Read on”, “Find in this talk”.', address: '/talks/the-mask-has-become-your-identity', at: '.reading .word-button', opens: '[data-part="read"] button', seen: 'while reading' },
      bar: { name: 'Bar at the foot', about: 'Home, Satsang, Programs, Teachings, Menu. On narrow windows.', at: '.tabbar' },
      signs: { name: 'Signs of YouTube, WhatsApp …', about: 'In the footer, and in the share menu.', at: '.footer-links__social' },
      icons: { name: 'Icons and drawings', about: 'Every one, with its name.', address: '/programs/mahashivratri', at: '.title-mark__sign' },
      'brush-line': { name: 'Brush line under a word', about: 'Drawn as the pointer comes near.', address: '/talks', at: '.place-doors__said', opens: '.search-rise__every button', seen: 'at a press on “Every subject”' },
      'soft-scroll': { name: 'Scrolling in a small box', about: 'Words fade where there is more.', address: '/talks', at: '.soft-scroll.is-long', opens: '.face-first__door', seen: 'at a press on “Read on”' },
    },
  },
};

/** What is said to a page of the site about a part one comes to see there (studies/showPart.js). */
export const wordOf = ({ at, name, scroll, opens }) => ({ at, name, scroll, opens });

export const FIRST_PAGE = Object.keys(PAGES)[0];

/** The page of the playground for an address of the site, or of its study: '/study/talks/…' is one talk. */
export function pageOf(pathname) {
  const path = pathname.replace(/[?#].*/, '').replace(/^\/study(?=\/)/, '').replace(/\/$/, '');
  return Object.keys(PAGES).find((key) => PAGES[key].isAt?.test(path)) ?? 'every';
}

/** Where the playground is opened from an address of the site. */
export const playgroundOf = (pathname) => `/playground?page=${pageOf(pathname)}`;
