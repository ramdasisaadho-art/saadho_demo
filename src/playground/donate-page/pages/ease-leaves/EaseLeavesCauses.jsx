import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Facts } from '../../given/Facts.jsx';
import { EaseLeavesOnward } from './EaseLeavesOnward.jsx';
import { named } from './named.js';
import { LEAVES } from './pictures.js';
import './ease-leaves-causes.css';

/**
 * What is said of each thing one can give to, on the paper beside its open leaf, one at a time: they lie in one place, and the one whose leaf is open is there.
 * At the foot stands the way on, which is the small name of what follows: as one scrolls on it comes up with the page, and is the label over that title.
 * title: the page's own, small over each;  label: what they are, read aloud
 * at: which one is there, by its place (-1: the first screen, over the first of them; past the last: that one still, as it leaves)
 * isStaged: they lie in one place (EaseLeaves.jsx); else all stand one under the other, each with its photograph
 */
export function EaseLeavesCauses({ title, label, slides, at, isStaged, onward }) {
  const last = slides.length - 1;
  const isPast = at > last;
  return (
    <section className="ease-leaves-causes" aria-label={label}>
      <div className="ease-leaves-causes__stay">
        <div className="ease-leaves-causes__says">
          <p className="ease-leaves-causes__page t-label" aria-hidden="true">{title}</p>
          <div className="ease-leaves-causes__one">
            {slides.map((slide, i) => {
              const isOn = i === Math.min(Math.max(at, 0), last);
              return (
                <article key={slide.key} id={slide.key} className="ease-leaves-cause" data-on={isOn ? '' : undefined} inert={isStaged && (!isOn || at < 0)}>
                  <Photo className="ease-leaves-cause__photo" photo={LEAVES[slide.key]} />
                  <h2 className="ease-leaves-cause__title t-title">{named(slide.title).map((part) => <span key={part}>{part} </span>)}</h2>
                  <div className="ease-leaves-cause__words">
                    <p className="t-lede">{slide.line}</p>
                    {slide.lineOr && <p className="t-lede">{slide.lineOr}</p>}
                    {slide.last && <p className="t-lede">{slide.last}</p>}
                    {slide.facts && <Facts facts={slide.facts} whole className="t-body-s" />}
                  </div>
                  <div className="ease-leaves-cause__calls">
                    <Button iconAfter={<ArrowIcon />}>{slide.buttons[0].label}</Button>
                    {slide.buttons[1] && <Button variant="text" size="sm">{slide.buttons[1].label}</Button>}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
        <EaseLeavesOnward className="ease-leaves-causes__onward" data-past={isPast ? '' : undefined} inert={isStaged && (isPast || at < 0)} {...onward} />
      </div>
    </section>
  );
}
