import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { arrives } from '#components/arrive/arrives.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { pictureNamed } from './pictures.js';
import './river-ways.css';

/** Tan, man, dhan: the three ways as three lines, beside one photo as tall as they are. words: `ways` */
export function RiverWays({ words: { eyebrow, heading, intro, items, button } }) {
  return (
    <Section id="ways" column={false} className="seva-river-ways">
      <div className="seva-river-ways__sides">
        <div className="seva-river-ways__plate">
          <BloomPhoto className="seva-river-ways__photo" photo={{ ...pictureNamed('seva-tree'), position: '62% 40%' }} inView />
        </div>
        <div>
          <SectionHead id="ways" eyebrow={eyebrow} title={heading} intro={intro} className="seva-river-ways__head" />
          <ul>
            {items.map(({ title, gloss, text, link }) => (
              <li key={title} className="seva-river-ways__way" ref={arrives}>
                <h3 className="seva-river-ways__name t-title">{title}</h3>
                <div>
                  <p className="t-heading-s">{gloss}</p>
                  <p className="seva-river-ways__text t-body">{text}</p>
                  {link && <MoreLink className="seva-river-ways__link" label={link.label} href={link.href} />}
                </div>
              </li>
            ))}
          </ul>
          <div className="seva-river-ways__call">
            <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
          </div>
        </div>
      </div>
    </Section>
  );
}
