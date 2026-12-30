import { useId } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Facts } from '../../given/Facts.jsx';
import { useOpensInPlace } from './useOpensInPlace.js';
import './wall-causes.css';

/**
 * What one can give to: names between the brush's lines. Press one, and all that is told of it comes under it: its line, small what the campaign has
 * besides (last winter, its facts), and its buttons. Of the ashram's two texts it is the one that asks for help (lineOr).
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
              <p className="t-body" data-lights>{slide.lineOr ?? slide.line}</p>
              {(slide.last || slide.facts) && (
                <div className="wall-cause__small t-body-s" data-lights>
                  {slide.last && <p>{slide.last}</p>}
                  {slide.facts && <Facts facts={slide.facts} whole />}
                </div>
              )}
              <p className="wall-cause__ways" data-lights>
                {slide.buttons.map((button) =>
                  button.gift ? (
                    <Button key={button.label} variant="text" iconAfter={<ArrowIcon />} onClick={() => onGift(button)}>{button.label}</Button>
                  ) : (
                    <Button key={button.label} variant="text" href={button.to}>{button.label}</Button>
                  ),
                )}
              </p>
            </div>
            <span className="wall-cause__under" data-foot><BrushLine ink /></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
