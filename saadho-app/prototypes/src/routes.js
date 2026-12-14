/* Prototype: the pages, chosen by the address's hash (useHashRoute). The real site routes on
   the server and its CMS; this table stands in for it, so it stays at the app's edge.
   A route: { id, match(hash), active (the nav section it marks), Page, props?, Footer }. */
import { HimalayaFooter } from './components/footer/HimalayaFooter.jsx';
import { PaintedFooter } from './components/footer/PaintedFooter.jsx';
import { ProgramPage } from './pages/program/ProgramPage.jsx';
import { panchakshari } from './pages/program/panchakshari.js';
import { SatsangPage } from './pages/satsang/SatsangPage.jsx';

// Every page but Satsang ends in the painted footer; Satsang keeps its own dark one
export const DEFAULT_ROUTE = {
  id: 'panchakshari',
  match: () => true,
  active: 'programs',
  Page: ProgramPage,
  props: { content: panchakshari },
  Footer: PaintedFooter,
};

// In order: the first that matches wins. #/satsang/live (useSatsangPanels) is still Satsang.
export const ROUTES = [
  { id: 'satsang', match: (hash) => hash.startsWith('#/satsang'), active: 'satsang', Page: SatsangPage, Footer: HimalayaFooter },
  // Until the other pages exist, the address bar's root, #/programs… and the rest land here
  DEFAULT_ROUTE,
];
