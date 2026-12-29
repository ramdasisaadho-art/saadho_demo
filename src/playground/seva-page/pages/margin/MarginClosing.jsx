import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Emblem } from '#components/icons/Emblem.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import './margin-closing.css';

/** The page's last words, in the words' column, with seva's emblem in the margin as a book's printer sets his sign. words: `closing` */
export const MarginClosing = ({ words: { heading, line, button } }) => (
  <Section id="closing" column={false}>
    <div className="seva-margin-closing">
      <Emblem name="seva" className="seva-margin-closing__emblem" />
      <div>
        <h2 className="t-title" id={headingId('closing')}>{heading}</h2>
        <p className="seva-margin-closing__line seva-margin-read">{line}</p>
        <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
      </div>
    </div>
  </Section>
);
