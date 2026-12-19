/* Prototype: the pages, chosen by the address's hash (useHashRoute). The real site routes on
   the server and its CMS; this table stands in for it, so it stays at the app's edge.
   A route: { id, match(hash), active (the nav section it marks), Page, props?, Footer }. */
import { HimalayaFooter } from './components/footer/HimalayaFooter.jsx';
import { PaintedFooter } from './components/footer/PaintedFooter.jsx';
import { StudyProgramPage } from './pages/program/StudyProgramPage.jsx';
import { mahashivratri } from './pages/program/mahashivratri.js';
import { panchakshari } from './pages/program/panchakshari.js';
import { SatsangPage } from './pages/satsang/SatsangPage.jsx';

// Every page but Satsang ends in the painted footer; Satsang keeps its own dark one
// Prototype: the program pages are drawn by StudyProgramPage, the program page with its section
// designs to try (?study=1); the real one is ProgramPage
export const DEFAULT_ROUTE = {
  id: 'mahashivratri',
  match: () => true,
  active: 'programs',
  Page: StudyProgramPage,
  props: { content: mahashivratri },
  Footer: PaintedFooter,
};

// In order: the first that matches wins. #/satsang/live (useSatsangPanels) is still Satsang.
export const ROUTES = [
  { id: 'satsang', match: (hash) => hash.startsWith('#/satsang'), active: 'satsang', Page: SatsangPage, Footer: HimalayaFooter },
  {
    id: 'panchakshari',
    match: (hash) => hash.startsWith('#/programs/panchakshari'),
    active: 'programs',
    Page: StudyProgramPage,
    props: { content: panchakshari },
    Footer: PaintedFooter,
  },
  // Until the other pages exist, the address bar's root, #/programs… and the rest land on the
  // newest program, Mahashivratri
  DEFAULT_ROUTE,
];
