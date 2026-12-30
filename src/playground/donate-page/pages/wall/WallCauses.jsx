import { useId } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useOpensInPlace } from './useOpensInPlace.js';
import './wall-causes.css';

/**
 * What one can give to: names between the brush's lines. Press one, and its line and its button come under it.
 * Only what gives is here: "Know More" and the facts of the campaign are its own section's.
 */
export function WallCauses({ hero, onGift }) {
  const id = useId();
  const { whole, open, choose } = useOpensInPlace();
  return (
    <div className="wall-causes" ref={whole}>
      <ul aria-label={hero.label}>
        {hero.slides.map((slide, i) => (
          <li key={slide.key} className="wall-cause" data-glides data-open={i === open ? '' : undefined}>
            <h2>
              <button type="button" className="wall-cause__name t-highlight" aria-expanded={i === open} aria-controls={`${id}-${i}`} onClick={() => choose(i)}>
                <span>{slide.title}</span>
                <PenIcon name="down" />
              </button>
            </h2>
            <div className="wall-cause__more" id={`${id}-${i}`}>
              <p className="t-body" data-lights>{slide.line}</p>
              {slide.buttons.filter((button) => button.gift).map((button) => (
                <p key={button.label} data-lights>
                  <Button variant="text" iconAfter={<ArrowIcon />} onClick={() => onGift(button)}>{button.label}</Button>
                </p>
              ))}
            </div>
            <span className="wall-cause__under" data-foot><BrushLine ink /></span>
          </li>
        ))}
      </ul>
      <p className="wall-causes__note t-body-s" data-glides>{hero.note}</p>
    </div>
  );
}
