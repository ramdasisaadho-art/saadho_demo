import { PART_TAGS } from '#lib/smallTags.js';
import Articles from './Articles/Articles.astro';
import Closing from './Closing/Closing.astro';
import Faq from './Faq/Faq.astro';
import Flow from './Flow/Flow.astro';
import Gallery from './Gallery/Gallery.astro';
import Hero from './Hero/Hero.astro';
import List from './List/List.astro';
import Mantra from './Mantra/Mantra.astro';
import Process from './Process/Process.astro';
import Prose from './Prose/Prose.astro';
import Related from './Related/Related.astro';
import SatsangHero from './SatsangHero/SatsangHero.astro';
import Schedule from './Schedule/Schedule.astro';
import Steps from './Steps/Steps.astro';
import Verse from './Verse/Verse.astro';
import Voices from './Voices/Voices.astro';

/**
 * The tags a page's MDX may use, without importing them: its sections, and the small tags inside them. <Talks> is only on the page of
 * the talks, whose route gives it (pages/talks/[...on].astro).
 */
export const TAGS = { Hero, Prose, Flow, Verse, Related, Process, Gallery, Faq, Mantra, List, Steps, Voices, Schedule, Closing, SatsangHero, Articles, ...PART_TAGS };
