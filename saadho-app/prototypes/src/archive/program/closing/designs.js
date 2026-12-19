/* Archive: closing designs set aside, by the name the study knew them by; the gallery
   (src/archive/ArchivePage) draws each with sample content. */
import { variant } from '../../../lib/variant.js';
import { ProgramClosing } from '../../../components/program/ProgramClosing.jsx';
import { ClosingDrawn } from './ClosingDrawn.jsx';
import { ClosingMala } from './ClosingMala.jsx';
import { ClosingTicket } from './ClosingTicket.jsx';
import { ClosingNumeral } from './ClosingNumeral.jsx';
import { ClosingVow } from './ClosingVow.jsx';

export const DESIGNS = {
  drawn: ClosingDrawn,
  flame: variant(ProgramClosing, { painting: undefined }),
  mala: ClosingMala,
  ticket: ClosingTicket,
  numeral: ClosingNumeral,
  vow: ClosingVow,
};
