import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { useOneOf } from './useOneOf.js';
import './focus-causes.css';

/**
 * The first screen's words, on the photograph's soft side: what one can give to, one at a time, and their names at the foot, where a page of the site has its facts.
 * All of them lie in one place, which is as high as the longest, so nothing moves as one chooses another; the words come into focus. Nothing turns by itself.
 * hero: words.hero
 */
export function FocusCauses({ hero }) {
  const { slides, note, label } = hero;
  const { list, tab, panel } = useOneOf(slides.map(({ key }) => key));
  return (
    <section className="focus-causes" aria-label={label}>
      <div className="container focus-causes__in">
        <div className="focus-causes__words">
          {slides.map((slide, i) => (
            <div key={slide.key} className="focus-causes__one" {...panel(i)}>
              <h1 className="focus-causes__title t-display">{slide.title}</h1>
              <p className="focus-causes__line t-lede">{slide.line}</p>
              <div className="focus-causes__calls">
                {slide.buttons.map(({ label: says, to }) =>
                  to ? (
                    <Button key={says} variant="text" href={to}>{says}</Button>
                  ) : (
                    <Button key={says} iconAfter={<ArrowIcon />}>{says}</Button>
                  ),
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="focus-causes__foot">
          <div className="focus-causes__names no-bar" aria-label={label} {...list}>
            {slides.map((slide, i) => (
              <button key={slide.key} className="focus-causes__name t-statement-s" {...tab(i)}>
                <span className="focus-causes__word">
                  {slide.title}
                  <span className="focus-causes__stroke"><BrushLine ink /></span>
                </span>
              </button>
            ))}
          </div>
          <p className="focus-causes__note t-meta">{note}</p>
        </div>
      </div>
    </section>
  );
}
