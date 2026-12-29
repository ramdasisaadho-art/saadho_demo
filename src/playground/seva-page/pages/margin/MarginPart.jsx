import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { Section } from '#sections/parts/Section.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { DryStroke } from './DryStroke.jsx';
import './margin-part.css';

/**
 * A section in the page's three columns: its name in the left margin, where it stays for as long as its words are read; the words; and in the right margin
 * what goes with them. In a narrower window the name stands over the words, and on a phone what goes with them comes after.
 * stroke:   which dry stroke of the page leads into it, from 1; left out where a photograph is pause enough
 * beside:   what stands in the right margin
 * children: the words
 */
export function MarginPart({ id, eyebrow, heading, stroke, beside, className, children }) {
  return (
    <Section id={id} column={false} className={cx('seva-margin-part', className)}>
      <div className="seva-margin-part__columns">
        {stroke && <DryStroke nth={stroke} className="seva-margin-part__stroke" />}
        <header className="seva-margin-part__head">
          {eyebrow && <p className="seva-margin-part__eyebrow t-label">{eyebrow}</p>}
          <h2 className="seva-margin-part__name t-heading-l" id={headingId(id)}>{heading}</h2>
        </header>
        <div className="seva-margin-part__words seva-margin-read">{children}</div>
        {beside && <div className="seva-margin-part__beside">{beside}</div>}
      </div>
    </Section>
  );
}

/** A small upright photograph in the right margin. at: its crop, where the page has one of its own */
export const MarginPhoto = ({ photo, at }) => (
  <div className="seva-margin-photo">
    <Photo photo={photo} style={at && { objectPosition: at }} sizes="(min-width: 821px) 20rem, 72vw" />
  </div>
);
