import * as brush from './brushDrawings.js';

/*
  THE SITE'S ICONS: which drawing stands for what, on every page.

  To change one:      write another drawing's name behind it. Its look and its movement come with it, everywhere.
  To change them all: give the lines other drawings, from another file of drawings.
  A new drawing:      strokes.js says how one is written down. brushDrawings.js has the site's; whole sets that are only being
                      tried are in src/studies/icons/sets/, and one that is picked moves over here (sets.js there says how).

  A component asks for what an icon is for, never for a drawing: <PenIcon name="search" />, <ArrowIcon />, <QuestionMark />.
  A study page (?icons=…) puts another set's drawings behind the same names, so what is tried there is what a line here would do.

  Not in this list, for they are no icons one changes: the logo, the ornaments and emblems (Ornament.jsx, Emblem.jsx), other companies' own signs where
  one shares (BrandIcon.jsx), the ring that plays in the theater (PlayRing.jsx), and the menu's and the bar's drawings, which change shape (nav/).
*/
export const ICON_SET = {
  // On and back
  forward: brush.arrow,
  step: brush.steps,
  down: brush.chevron,
  exit: brush.door,

  // Finding
  search: brush.lens,
  narrow: brush.lines,
  close: brush.cross,

  // Watching
  play: brush.sail,
  again: brush.round,
  theater: brush.wideScreen,

  // A talk, kept and passed on
  save: brush.ribbon,
  share: brush.bowl,
  link: brush.chain,
  tick: brush.check,

  // On or off, wherever something is switched
  switch: brush.beadAcross,

  // An answer in a form: one of which several may be chosen; one of two
  choice: brush.tickInPrint,
  either: brush.beadInRing,

  // Beside words
  question: brush.dialogue,
  invitation: brush.dialogue,
  time: brush.clock,
  picture: brush.picture,

  // The footer's
  youtube: brush.youtubePrint,
  instagram: brush.instagramPrint,
  facebook: brush.facebookPrint,
  linkedin: brush.linkedinPrint,
  email: brush.emailPrint,
};
