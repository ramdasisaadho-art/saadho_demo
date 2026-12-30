import { useId } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useOpensInPlace } from './useOpensInPlace.js';
import './wall-causes.css';

/**
 * The four one can give to, as one list on the wall: one is open and large, with its line and its button; the others are names between the brush's lines.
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
              <button type="button" className="wall-cause__press" aria-expanded={i === open} aria-disabled={i === open || undefined} aria-controls={`${id}-${i}`} onClick={() => choose(i)}>
                <span className="wall-cause__name t-heading" data-shut>
                  <span>{slide.title}</span>
                  <PenIcon name="down" />
                </span>
                <span className="wall-cause__title t-display" data-lights>{slide.title}</span>
              </button>
            </h2>
            <div className="wall-cause__more" id={`${id}-${i}`}>
              <p className="wall-cause__line t-body-l" data-lights>{slide.line}</p>
              <p className="wall-cause__way" data-lights>
                {slide.buttons.filter((button) => button.gift).map((button) => (
                  <Button key={button.label} iconAfter={<ArrowIcon />} onClick={() => onGift(button)}>{button.label}</Button>
                ))}
              </p>
            </div>
            <BrushLine ink />
          </li>
        ))}
      </ul>
      <p className="wall-causes__note t-body-s" data-glides>{hero.note}</p>
    </div>
  );
}
