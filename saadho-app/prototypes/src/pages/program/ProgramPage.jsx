import { useMemo } from 'react';
import { Button } from '../../components/Button.jsx';
import { ArrowIcon } from '../../components/icons/BrushIcons.jsx';
import { FactStrip } from '../../components/FactStrip.jsx';
import { PageHero } from '../../components/hero/PageHero.jsx';
import { ProgramClosing } from '../../components/program/ProgramClosing.jsx';
import { SECTION_DESIGNS } from '../../components/program/sections.js';
import { usePageTheme } from '../../lib/pageTheme.js';
import { normalizeProgram } from './programContent.js';

/**
 * A program's page (content: ProgramContent, see programContent.js): the photo hero with its one
 * call and the program's facts, then the content sections in the order the content gives
 * them, each drawn in the design it names (components/program/sections.js), then the closing
 * call on the plain paper (ProgramClosing), which lets the page run on into the painted footer.
 * The page wears its own colour theme (content.theme, lib/pageTheme.js).
 */
export function ProgramPage({ content: raw }) {
  const content = useMemo(() => normalizeProgram(raw, SECTION_DESIGNS), [raw]);
  const { hero, cta, facts, factsLabel, closing } = content;
  usePageTheme(content.theme);
  return (
    <main id="main" className="program-page">
      <PageHero
        content={hero}
        actions={
          cta
            ? [
                <Button key="cta" href={cta.href} iconAfter={<ArrowIcon />}>
                  {cta.label}
                </Button>,
              ]
            : []
        }
        facts={facts?.length > 0 && <FactStrip facts={facts} aria-label={factsLabel} arrive />}
      />
      {content.sections.map(({ kind, design, ...props }) => {
        const Design = SECTION_DESIGNS[kind][design];
        return <Design key={props.id} {...props} />;
      })}
      {closing && <ProgramClosing {...closing} />}
    </main>
  );
}
