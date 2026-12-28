import * as brush from './brushDrawings.js';

/*
  THE SITE'S ICONS: which drawing stands for what, on every page.

  To change one:      write another drawing's name behind it. Its look and its movement come with it, everywhere.
  To change them all: give the lines other drawings, from another file of drawings.
  A new drawing:      strokes.js says how one is written down. brushDrawings.js has the site's; whole sets that are only being
                      tried are in src/studies/icons/sets/, and one that is picked moves over here (sets.js there says how).

  A component asks for what an icon is for, never for a drawing: <PenIcon name="search" />, <ArrowIcon />, <QuestionMark />.
  A study page (?icons=…) puts another set's drawings behind the same names, so what is tried there is what a line here would do.

  Two halves: ICON_SET, the drawings; and SIGNS, under it, those that do more than a drawing can.

  Not in this list, for no other hand is to draw them:
    the logo, and the waves of the menu's button, which are the logo's (nav/WaveIcon.jsx)
    a page's ornaments: the marks under titles, the strokes round them, sign-offs, a mandala's beads (Ornament.jsx, Emblem.jsx)
    its paintings: the lamp, the lotus, the flame at sunrise (PaintedIcon.jsx), and the bottom bar's own drawings (nav/tabbar/, BarIcon.jsx)
    other companies' marks where one shares: each keeps its true shape (BrandIcon.jsx); what they lie on is `shareSign`
    a round bullet before a name, which is type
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
  question: brush.dialogueSmall,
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

/**
 * The other half: signs that are painted on, soak up ink, are drawn out or tell the time, so that each is a component. Its own file has the site's look
 * and movement, and asks for it by the name here (withIconDesign, iconDesign.jsx): to change one, change it there. They aren't imported here, or every
 * page would be sent all of them.
 */
export const SIGNS = {
  quotation: 'quotation marks', // QuoteIcon.jsx
  profile: 'account', // BrushIcons.jsx, YouIcon
  shareSign: 'signs in Share', // BrandSign.jsx, in talks/SharePanel.jsx
  stepBead: 'one step', // StepMark.jsx, and the two after it
  stepFlame: 'last step',
  stepThread: 'line of steps',
  rowDot: 'gallery dots', // RowDot.jsx
  playButton: 'play button', // talks/OpenCircle.jsx, in talks/PlayRing.jsx
};
