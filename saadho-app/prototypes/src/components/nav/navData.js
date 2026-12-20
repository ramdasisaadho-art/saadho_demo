import { NAV_PHOTOS } from '../../assets.js';

/*
  The site's navigation content, in the shape the CMS will provide. Until then, this is
  the content. One object drives every place it appears, on every screen:

    sections  the header's links and their panels (laptops), the phone menu's list and
              its levels, the footer's columns. A section's items are links, or groups
              ({ label, items }) that head their links with a small title
    donate    the highlighted pill (a plain link: campaigns are reached from its page)
    live      which section turns "Live" on Sunday morning (phone menu, bottom bar)
    tabBar    the phone bottom bar's shortcuts: sections or pages, some changing once
              the person has done something (before)
    account   My Sadhana Space: its name, home and pages (header card, phone menu)
    signIn    the way in, until someone signs in (header card, phone menu)
    footer    the footer's words, and which sections it lists

  Change a label, a page or a photo here (or, later, in the CMS) and the header, the
  phone menu, the bottom bar and the footer all follow. navContent.js checks and
  completes it (see its NavContent type for every field).
  Links use '#/…' placeholders until real addresses are set.
*/

export const DEFAULT_NAV = {
  // The sections, in header order. Those without pages are plain links.
  sections: [
    { key: 'gurudev', label: 'Gurudev', href: '#/gurudev' },
    // Ask Gurudev is reached from the Satsang page
    { key: 'satsang', label: 'Satsang', href: '#/satsang' },
    {
      key: 'programs',
      label: 'Programs',
      href: '#/programs',
      items: [
        { label: 'Mahashivratri 2027', href: '#/programs/mahashivratri' },
        { label: 'Namo Abhyas', href: '#/programs/namo-abhyas' },
        { label: 'Swasthayam', href: '#/programs/swasthayam' },
        { label: 'Panchakshari Naad Sadhana', href: '#/programs/panchakshari' },
        { label: 'Navratri Naad Meditation', href: '#/programs/navratri' },
        {
          label: 'Advanced',
          items: [
            { label: 'Svabodh Sadhana Retreat', href: '#/programs/svabodh' },
            { label: 'Monsoon Sadhana', href: '#/programs/monsoon' },
          ],
        },
      ],
      photo: NAV_PHOTOS.programs,
    },
    {
      key: 'teachings',
      label: 'Teachings',
      href: '#/teachings',
      items: [
        { label: 'Talks', href: '#/talks' },
        { label: 'Books', href: '#/books' },
        { label: 'Articles', href: '#/articles' },
        { label: 'Podcasts', href: '#/podcasts' },
      ],
      photo: NAV_PHOTOS.teachings,
    },
    // Gurudev's travel calendar across cities
    { key: 'meet-gurudev', label: 'Meet Gurudev', href: '#/meet-gurudev' },
    // Kirtans & Chants
    { key: 'saadho-naad', label: 'Saadho Naad', href: '#/naad' },
    // Volunteering: every position is shared and applied for on this page
    { key: 'seva', label: 'Seva', href: '#/seva' },
  ],

  // Campaigns (Winter Seva…) are reached only through the Donate page
  donate: { key: 'donate', label: 'Donate', href: '#/donate' },

  // The Live Satsang page: open Sundays from 7:30 AM IST
  live: { section: 'satsang', label: 'Live', href: '#/satsang/live' },

  // Phone bottom bar: four shortcuts, then Menu (always there).
  // A shortcut is a section ({ section }) or a page ({ key, label, href }).
  // icon: one of the brush drawings in tabbar/tabIcons.js; label defaults to the section's.
  // before: what the shortcut shows until the person has that milestone (user.milestones):
  // until Namo Abhyas is done, the Teachings tab leads the way into it (with its own drawing).
  tabBar: [
    { key: 'home', label: 'Home', href: '#/', icon: 'home' },
    { section: 'satsang', icon: 'satsang' },
    { section: 'programs', icon: 'sadhana' },
    {
      section: 'teachings',
      icon: 'wisdom',
      before: { milestone: 'namo-abhyas', key: 'namo-abhyas', label: 'Teachings', href: '#/programs/namo-abhyas', icon: 'namo' },
    },
  ],

  // My Sadhana Space. signOut: the way out
  account: {
    label: 'My Sadhana Space',
    href: '#/mss',
    items: [
      { label: 'Today', href: '#/mss' },
      { label: 'My Satsangs', href: '#/mss/satsangs' },
      { label: 'My Sutras', href: '#/mss/sutras' },
      { label: 'My Questions', href: '#/mss/questions' },
      { label: 'Profile', href: '#/mss/profile' },
    ],
    signOut: 'Sign out',
  },

  // Until someone signs in: the way in, and the line above the quick sign-in
  signIn: { label: 'Sign in', lede: 'Welcome back to your Sadhana Space.' },

  // The footer's words. Its columns are the sections (all of them unless `sections` names
  // some), and Donate: those without pages together in the first, each with pages in its own.
  footer: {
    quote: 'Raising the consciousness of humanity one seeker at a time..',
    // Under the quote, as marks. An empty `href` draws the mark without a link until it is given
    social: [
      { key: 'youtube', label: 'YouTube', href: '' },
      { key: 'instagram', label: 'Instagram', href: '' },
      { key: 'facebook', label: 'Facebook', href: '' },
      { key: 'email', label: 'Email', href: 'mailto:programs@saadho.org' },
    ],
    moreLinks: 'More links',
    fewerLinks: 'Fewer links',
    copyright: 'Saadho Sangha Foundation',
    // The footer's own group, in the column of the section it names, under that section's pages
    terms: {
      under: 'teachings',
      label: 'Terms',
      links: [
        { label: 'Privacy', href: '#/privacy' },
        { label: 'Terms & Conditions', href: '#/terms' },
      ],
    },
  },
};
