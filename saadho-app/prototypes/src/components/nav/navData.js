import { NAV_PHOTOS } from '../../assets.js';

/*
  The site's navigation content, in the shape the CMS will provide. Until then, this is
  the content. One object drives every place it appears, on every screen:

    sections  the header's links and their panels (laptops), the phone menu's list and
              its levels, the footer's columns
    donate    the highlighted pill: its own panel (laptops) and level (phones)
    live      which section turns "Live" on Sunday morning (phone menu, bottom bar)
    tabBar    the phone bottom bar's shortcuts, pointing at sections
    account   My Sadhana Space: its name, home and pages (header card, phone menu, bar)
    signIn    the way in, until someone signs in (header card, phone menu, bar)
    footer    which sections the footer lists

  Change a label, a page or a photo here (or, later, in the CMS) and the header, the
  phone menu, the bottom bar and the footer all follow. navContent.js checks and
  completes it (see its NavContent type for every field).
  Links use '#/…' placeholders until real addresses are set.
*/

const programs = [
  { label: 'Foundational Sadhana Program', href: '#/programs/foundational' },
  { label: 'Saadho Well-being', href: '#/programs/well-being' },
  { label: 'Panchakshari Naad Sadhana', href: '#/programs/panchakshari' },
  { label: 'Navratri Naad Meditation', href: '#/programs/navratri' },
  { label: 'Svabodh Sadhana Retreat', href: '#/programs/svabodh' },
  { label: 'Monsoon Sadhana', href: '#/programs/monsoon' },
];

export const DEFAULT_NAV = {
  // The six sections, in header order (finalized menu, site plan 27 Nov)
  sections: [
    {
      key: 'satsang',
      label: 'Satsang',
      href: '#/satsang',
      items: [
        { label: 'Sunday Satsang', href: '#/satsang' },
        { label: 'Ask Gurudev', href: '#/ask' },
        { label: 'Saadho Community', href: '#/join' },
      ],
      photo: NAV_PHOTOS.satsang,
    },
    {
      key: 'sadhana',
      label: 'Sadhana',
      href: '#/programs',
      items: programs,
      footer: { hint: 'Not sure where to begin?', label: 'Program Finder', href: '#/program-finder' },
      photo: NAV_PHOTOS.sadhana,
    },
    {
      key: 'gurudev',
      label: 'Meet Gurudev',
      href: '#/meet-gurudev',
      items: [
        { label: 'Guru Darshan', href: '#/programs/guru-darshan' },
        { label: 'Ashram Darshan', href: '#/programs/ashram-darshan' },
        { label: 'Svabodh Sadhana Retreat', href: '#/programs/svabodh' },
        { label: 'Mahashivratri', href: '#/programs/mahashivratri' },
      ],
      photo: NAV_PHOTOS.gurudev,
    },
    {
      key: 'wisdom',
      label: 'Wisdom',
      href: '#/wisdom',
      items: [
        { label: 'Talks', href: '#/talks' },
        { label: 'Articles', href: '#/articles' },
        { label: 'Podcasts', href: '#/podcasts' },
        { label: 'Books', href: '#/books' },
        { label: 'Saadho Naad', href: '#/naad' },
      ],
      photo: NAV_PHOTOS.wisdom,
    },
    {
      key: 'sangha',
      label: 'Sangha',
      href: '#/sangha',
      items: [
        { label: 'City Sangha', href: '#/local-chapters' },
        { label: 'Saadho Community', href: '#/join' },
        { label: 'Volunteer & Seva', href: '#/seva' },
      ],
      photo: NAV_PHOTOS.sangha,
    },
    {
      key: 'about',
      label: 'About',
      href: '#/about',
      items: [
        { label: 'Gurudev', href: '#/gurudev' },
        { label: 'Five Fires', href: '#/five-fires' },
        { label: 'Shiva Temple', href: '#/shiva-temple' },
        { label: 'Diksha', href: '#/diksha' },
      ],
      photo: NAV_PHOTOS.about,
    },
  ],

  // Pages from the site plan: Donate (/donate), Donation campaign (/donate/{campaign}),
  // Offering (pop-up). Labels are placeholders to confirm.
  donate: {
    key: 'donate',
    label: 'Donate',
    href: '#/donate',
    items: [
      { label: 'Make a donation', href: '#/donate' },
      { label: 'Current campaigns', href: '#/donate/campaigns' },
      { label: 'Make an offering', href: '#/donate/offering' },
    ],
    footer: { hint: 'Give your time?', label: 'Volunteer & Seva', href: '#/seva' },
    photo: NAV_PHOTOS.donate,
  },

  // The Live Satsang page: open Sundays from 7:30 AM IST
  live: { section: 'satsang', label: 'Live', href: '#/satsang/live' },

  // Phone bottom bar: up to three shortcuts, then You and Menu (always there).
  // No Home: the logo takes you home, as on every brand site.
  // icon: one of the brush drawings in tabbar/tabIcons.js; label defaults to the section's.
  tabBar: [
    { section: 'satsang', icon: 'satsang' },
    { section: 'wisdom', icon: 'wisdom' },
    { section: 'sadhana', icon: 'sadhana' },
  ],

  // My Sadhana Space. short: its name in the bottom bar; signOut: the way out
  account: {
    label: 'My Sadhana Space',
    short: 'You',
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

  footer: ['satsang', 'sadhana', 'wisdom', 'about'],
};
