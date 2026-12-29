import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PageHero } from '#sections/Hero/PageHero.jsx';
import { photoOf } from './photos.js';
import './field-dark.css';
import './field-hero.css';

/** Three friends in green wheat, one full screen: the site's own opening (PageHero), with a small label over its title. */
export function FieldHero({ eyebrow, heading, line, button }) {
  return (
    <div className="field-hero field-dark" style={{ '--field-eyebrow': JSON.stringify(eyebrow) }}>
      <PageHero
        content={{ photo: { ...photoOf('seva-field'), position: '50% 44%', positionNarrow: '58% 0%' }, title: heading, lede: line }}
        actions={[
          <Button key="roles" href={button.to} iconAfter={<ArrowIcon />}>
            {button.label}
          </Button>,
        ]}
      />
    </div>
  );
}
