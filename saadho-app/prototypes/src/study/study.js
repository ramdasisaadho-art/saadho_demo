/* Prototype: the study layer. A program page's content names its theme and each section's
   design; the address tries others over them, and ?study=1 shows a switcher to choose with
   (StudySwitcher, from StudyProgramPage):
     ?<kind>=<design>  every section of that kind in another of its designs (?faq=ask), one of
                       the kind's in components/program/sections.js
     ?theme=<name>     the whole site in another colour theme (THEMES)
     ?shrine=<name>    the passage's Shivalinga in another painting (SHRINES)
     ?tz=<zone>        the schedule as a viewer in another time zone would see it
   The routes draw the program pages through StudyProgramPage, which reads this; ProgramPage
   and the content never do. Once a study is decided, the winner goes into the content (or
   styles/theme.css), the rest into src/archive, and its entries here go. */
import { PAINTINGS } from '../assets.js';
import { SECTION_DESIGNS } from '../components/program/sections.js';
import { DEFAULT_PAGE_THEME } from '../lib/pageTheme.js';
import { isZone } from '../lib/viewerZone.js';

/** The design ?<kind>= asks for, when the kind has one by that name; else null (the content's own). */
export function askedDesign(kind, params) {
  const asked = params.get(kind);
  return asked && Object.hasOwn(SECTION_DESIGNS[kind] ?? {}, asked) ? asked : null;
}

/** `content` with every section of a kind the address names in the design it asks for. */
export function withDesigns(content, params) {
  if (!Array.isArray(content.sections)) return content;
  return {
    ...content,
    sections: content.sections.map((s) => {
      const design = askedDesign(s?.kind, params);
      return design ? { ...s, design } : s;
    }),
  };
}

/* The colour themes to try (?theme=valley), over the page's own. Dusk and Nightfall are the
   pages' themes (styles/theme.css, Page themes); Valley is under study (theme-studies.css). If
   it is chosen, its values go into theme.css; if not, into src/archive/themes.css. */
export const THEMES = ['dusk', 'nightfall', 'valley'];

/** The colour theme `params` names; an unknown name, or none, is the page's own (`fallback`,
    its content's `theme`), or else the default. */
export function themeOf(params, fallback) {
  const asked = params.get('theme');
  return THEMES.includes(asked) ? asked : fallback || DEFAULT_PAGE_THEME;
}

/* Paintings a theme has repainted in its own colours, each in place of the one it repaints,
   by that one's src; the theme's block (styles/theme.css) sets the night they are painted in
   (--night-painted). Dusk is a page's theme now, so its paintings can go into that page's
   content, and this with them. */
const THEME_PAINTINGS = {
  dusk: new Map([
    [PAINTINGS.lingaGlow.src, PAINTINGS.lingaGlowDusk],
    [PAINTINGS.tripundraMist.src, PAINTINGS.tripundraMistDusk],
  ]),
};

/** `content` with each backdrop, a passage's or a step's, in `theme`'s painting of it, where the theme has one. */
export function withThemePaintings(content, theme) {
  const repainted = THEME_PAINTINGS[theme];
  if (!repainted || !Array.isArray(content.sections)) return content;
  const repaint = (part) => {
    const painting = repainted.get(part?.backdrop?.src);
    return painting ? { ...part, backdrop: { ...part.backdrop, ...painting } } : part;
  };
  return {
    ...content,
    sections: content.sections.map((section) => {
      const shown = repaint(section);
      return Array.isArray(shown?.steps) ? { ...shown, steps: shown.steps.map(repaint) } : shown;
    }),
  };
}

/* The painting the passage's shrine is set over (ProseShrine), chosen the same way
   (?shrine=ardhanarishvara): each in place of the content's Shivalinga, found by its src. The
   first is the default, the client's choice; `linga` is the content's own painting. A choice
   wins over the theme: the theme repaints the Shivalinga only (THEME_PAINTINGS), so once it is replaced there is nothing to
   repaint, and the choice brings its own night (shrine-studies.css). If one is chosen, its
   painting goes into the content in place of the Shivalinga, and this goes. */
export const SHRINES = { ardhanarishvara: PAINTINGS.ardhanarishvara, linga: null };

/** The shrine's painting `params` names; an unknown name falls back to the first. */
export function shrineOf(params) {
  const asked = params.get('shrine');
  return Object.hasOwn(SHRINES, asked) ? asked : Object.keys(SHRINES)[0];
}

/** Whether a section is set over the Shivalinga, the painting a shrine choice replaces. */
export function isShrineSection(section) {
  return section?.backdrop?.src === PAINTINGS.lingaGlow.src;
}

/** `content` with the Shivalinga a passage is set over in `shrine`'s painting, when it names one. */
export function withShrine(content, shrine) {
  const painting = SHRINES[shrine];
  if (!painting || !Array.isArray(content.sections)) return content;
  return {
    ...content,
    sections: content.sections.map((s) => (isShrineSection(s) ? { ...s, backdrop: { ...painting } } : s)),
  };
}

/* The viewer's time zone, over the device's, to see the schedule as a viewer
   elsewhere would: ?tz=America/New_York (any IANA zone; ?tz=Asia/Kolkata for India's). */

/** The zone ?tz= names, or null (the device's own) when it names none Intl knows. */
export function viewerZoneOf(params) {
  const zone = params.get('tz');
  return isZone(zone) ? zone : null;
}
