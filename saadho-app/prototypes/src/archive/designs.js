/* Prototype: everything set aside, as the gallery (ArchivePage) shows it. Each kind's designs
   are registered in its own folder (program/<kind>/designs.js), which is where a design
   archived from components/program/sections.js goes; the looks are listed here by the names
   their CSS keys on. */
import { DESIGNS as prose } from './program/prose/designs.js';
import { DESIGNS as list } from './program/list/designs.js';
import { DESIGNS as mantra } from './program/mantra/designs.js';
import { DESIGNS as steps } from './program/steps/designs.js';
import { DESIGNS as schedule } from './program/schedule/designs.js';
import { DESIGNS as verse } from './program/verse/designs.js';
import { DESIGNS as flow } from './program/flow/designs.js';
import { DESIGNS as process } from './program/process/designs.js';
import { DESIGNS as contribution } from './program/contribution/designs.js';
import { DESIGNS as faq } from './program/faq/designs.js';
import { DESIGNS as related } from './program/related/designs.js';
import { DESIGNS as closings } from './program/closing/designs.js';

/** Section designs by kind, in the order the gallery's chapters come */
export const ARCHIVED_SECTIONS = { prose, list, mantra, steps, schedule, verse, flow, process, contribution, faq, related };

/** Closing calls (ProgramClosing's place on a program page) */
export const ARCHIVED_CLOSINGS = closings;

/** Colour themes (themes.css; `original` is the base palette, which has no block) */
export const ARCHIVED_THEMES = ['original', 'marigold', 'snowline', 'deodar'];

/** The bottom bar's looks (nav/tabbar-looks.css, on <html data-tabbar>); `default`, the plain
    bar of tabbar.css, sets no look at all */
export const ARCHIVED_BAR_LOOKS = ['default', 'ring', 'orb', 'arch', 'rise', 'island', 'brush', 'brush-orb'];

/** Drawings of the painted bar's Menu (nav/menu-icons.css, on <html data-menu-icon>) */
export const ARCHIVED_MENU_ICONS = ['strokes', 'mark', 'mark-bold', 'waves'];
