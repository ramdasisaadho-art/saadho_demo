/* Archive: faq designs set aside, by the name the study knew them by; the gallery
   (src/archive/ArchivePage) draws each with sample content. */
import { FaqAccordion } from './FaqAccordion.jsx';
import { FaqPlain } from './FaqPlain.jsx';
import { FaqDialogue } from './FaqDialogue.jsx';
import { FaqDialogueFold } from './FaqDialogueFold.jsx';
import { FaqIndex } from './FaqIndex.jsx';

export const DESIGNS = {
  accordion: FaqAccordion,
  plain: FaqPlain,
  dialogue: FaqDialogue,
  'dialogue-fold': FaqDialogueFold,
  index: FaqIndex,
};
