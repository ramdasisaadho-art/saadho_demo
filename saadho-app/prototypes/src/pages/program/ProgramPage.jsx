import { Button } from '../../components/Button.jsx';
import { ArrowIcon } from '../../components/icons/BrushIcons.jsx';
import { FactStrip } from '../../components/FactStrip.jsx';
import { PageHero } from '../../components/hero/PageHero.jsx';
import { ClosingCall } from '../../components/ClosingCall.jsx';

/**
 * A program's page (content: ProgramContent, see panchakshari.js): the photo hero with its one
 * call and the program's facts, then the closing call on the plain paper, which lets the
 * page run on into the painted footer.
 */
export function ProgramPage({ content }) {
  const { hero, cta, facts, factsLabel, closing } = content;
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
      {closing && <ClosingCall {...closing} />}
    </main>
  );
}
