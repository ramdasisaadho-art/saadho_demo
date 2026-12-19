import { useMemo } from 'react';
import { Button } from '../../components/Button.jsx';
import { ArrowIcon } from '../../components/icons/BrushIcons.jsx';
import { FactStrip } from '../../components/FactStrip.jsx';
import { PageHero } from '../../components/hero/PageHero.jsx';
import { SectionNav } from '../../components/nav/section/SectionNav.jsx';
import { ProgramClosing } from '../../components/program/ProgramClosing.jsx';
import { SECTION_KINDS } from '../../components/program/sections.js';
import { usePageTheme } from '../../lib/pageTheme.js';
import { normalizeProgram } from './programContent.js';

/**
 * A program's page (content: ProgramContent, see programContent.js): the photo hero with its one
 * call and the program's facts, then the content sections in the order the content gives
 * them, then the closing call on the plain paper (ProgramClosing), which lets the page run on into the
 * painted footer. A long page (or one whose content asks) has the section navigator under the
 * header once the hero has gone (SectionNav; content.sectionNav). The page wears its own colour
 * theme (content.theme, lib/pageTheme.js).
 *
 * sections: the registry of section kinds (components/program/sections.js), kind → component.
 *           A section of a kind it lacks draws nothing.
 * Closing:  the design of the closing call (ProgramClosing; another takes the same props).
 * heroLook: the hero's look (PageHero's `look`): 'photo', or 'watercolor' (a study).
 */
export function ProgramPage({ content: raw, sections: kinds = SECTION_KINDS, Closing = ProgramClosing, heroLook = 'photo' }) {
  const content = useMemo(() => normalizeProgram(raw, kinds), [raw, kinds]);
  const { hero, cta, facts, factsLabel, closing, sectionNav } = content;
  usePageTheme(content.theme);
  return (
    <main id="main" className="program-page">
      <PageHero
        content={hero}
        look={heroLook}
        actions={
          cta
            ? [
                <Button key="cta" href={cta.href} iconAfter={<ArrowIcon />}>
                  {cta.label}
                </Button>,
              ]
            : []
        }
        facts={
          facts?.length > 0 && (
            <FactStrip facts={facts} tone={heroLook === 'watercolor' ? 'dark' : 'light'} aria-label={factsLabel} arrive />
          )
        }
      />
      {sectionNav && <SectionNav {...sectionNav} />}
      {content.sections.map(({ kind, ...props }) => {
        const Kind = kinds[kind];
        return <Kind key={props.id} {...props} />;
      })}
      {closing && <Closing {...closing} />}
    </main>
  );
}
