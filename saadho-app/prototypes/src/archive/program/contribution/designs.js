/* Archive: contribution designs set aside, by the name the study knew them by; the gallery
   (src/archive/ArchivePage) draws each with sample content. */
import { variant } from '../../../lib/variant.js';
import { ContributionLamp } from './ContributionLamp.jsx';
import { ContributionPass } from './ContributionPass.jsx';
import { ContributionPlain } from './ContributionPlain.jsx';

export const DESIGNS = {
  lamp: ContributionLamp,
  'lamp-night': variant(ContributionLamp, { surface: 'night' }),
  pass: ContributionPass,
  plain: ContributionPlain,
};
