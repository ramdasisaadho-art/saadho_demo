/* Archive: prose designs set aside, by the name the study knew them by; the gallery
   (src/archive/ArchivePage) draws each with sample content. */
import { ProseNight } from './ProseNight.jsx';
import { ProseBand } from './ProseBand.jsx';
import { ProsePlain } from './ProsePlain.jsx';
import { ProseSacred } from './ProseSacred.jsx';
import { ProseLamp } from './ProseLamp.jsx';
import { ProseKindle } from './ProseKindle.jsx';
import { ProsePatrika } from './ProsePatrika.jsx';
import { ProseUnion } from './ProseUnion.jsx';
import { ProseFolio } from './ProseFolio.jsx';
import { ProseFolioBare } from './ProseFolioBare.jsx';

export const DESIGNS = {
  night: ProseNight,
  band: ProseBand,
  plain: ProsePlain,
  sacred: ProseSacred,
  lamp: ProseLamp,
  kindle: ProseKindle,
  patrika: ProsePatrika,
  union: ProseUnion,
  folio: ProseFolio,
  'folio-bare': ProseFolioBare,
};
