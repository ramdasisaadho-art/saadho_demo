import { coverSizes } from '#lib/coverSizes.js';
import { Lines } from '#sections/parts/Lines.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/list-head.css';
import './articles-hero.css';

/**
 * The head of the articles, built as the talks' is (parts/list/find/FindDaybreak.jsx): the title and the search in the dark, and
 * under them, where the sun rises there, a shelf by lamplight with Gurudev's photographs, whose foot becomes the page's paper.
 * The shelf begins under the row of subjects, however wide the window, so no words lie over a face.
 *
 * id:        the section's, which is named by this title
 * intro?:    the line under the title, as SectionHead takes it
 * picture:   the photograph, as photoNamed gives it; its `night` is the dark above it
 * children:  the search, 52px high (--field-h), and the row of subjects right under it. Their room is kept without them.
 *            When each arrives: --search-at, --tags-at, --tag-step (list-head.css)
 */
export function ArticlesHero({ id, title, intro, picture, children }) {
  return (
    <header className="list-head articles-hero" style={{ '--night': picture.night }}>
      <div className="articles-hero__scene">
        <img
          className="articles-hero__photo"
          src={picture.src}
          srcSet={picture.srcSet}
          sizes={picture.srcSet && coverSizes(picture, '100vw', '667px')}
          alt={picture.alt}
          width={picture.width}
          height={picture.height}
          decoding="async"
          fetchPriority="high"
        />
        {/* As far as the header stands over the dark */}
        <div className="articles-hero__dark" data-nav="dark" />
      </div>
      <div className="list-head__top articles-hero__top container">
        <h1 className="list-head__title t-display" id={headingId(id)}>
          <span className="list-head__name">{title}</span>
        </h1>
        {intro && (
          <p className="articles-hero__intro t-lede">
            <Lines value={intro} />
          </p>
        )}
      </div>
      <div className="articles-hero__find container">{children}</div>
    </header>
  );
}
