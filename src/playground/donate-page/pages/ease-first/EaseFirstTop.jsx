import { useEffect, useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { EaseFirstCauses } from './EaseFirstCauses.jsx';
import { SCENES } from './pictures.js';
import './ease-first-scene.css';
import './ease-first-top.css';

/**
 * The first screen, of the family of the programs': one photograph, its people at the right, all words in one column at the left. Under the title stands what
 * one can give to, as a list: one that is chosen brings its photograph, its words unfold under its name, and the button says its name. Pressed again, it goes.
 * The gift in each photograph lies there a second time, cut to itself (`__gift`): it is what is left as the photograph pales (ease-first.css).
 * hero: words.js;  offer: the button at rest;  cause: the key of the one chosen, or null;  onCause(key): one is pressed;  onRoom(px): how high its words stand, whenever that changes
 */
export function EaseFirstTop({ hero, offer, cause, onCause, onRoom }) {
  const column = useRef(null);
  useEffect(() => {
    const seen = new ResizeObserver(([{ borderBoxSize }]) => onRoom(Math.round(borderBoxSize[0].blockSize)));
    seen.observe(column.current);
    return () => seen.disconnect();
    // (the callback only writes a value down: any one of them does)
  }, []);
  const [name, ...rest] = hero.title.split(' ');
  const shown = cause ?? 'page';
  const scenes = ['page', ...hero.slides.map(({ key }) => key)];
  return (
    <div className="ease-first-stage">
      <section className="ease-first-top" aria-labelledby="ease-first-title" data-nav="dark">
        <div className="ease-first-top__scene">
          {scenes.map((key) => (
            <div key={key} className="ease-first-top__picture" data-scene={key} data-on={key === shown ? '' : undefined} aria-hidden={key !== shown}>
              {/* (narrow: its own out-of-focus side, under the words) */}
              <Photo className="ease-first-top__photo ease-first-top__photo--ground" photo={{ ...SCENES[key], alt: '' }} eager fetchPriority="low" />
              <Photo className="ease-first-top__photo" photo={SCENES[key]} eager fetchPriority={key === 'page' ? 'high' : 'low'} />
            </div>
          ))}
        </div>
        <div className="ease-first-top__gift" aria-hidden="true">
          {scenes.map((key) => (
            <div key={key} className="ease-first-top__picture" data-scene={key} data-on={key === shown ? '' : undefined}>
              <Photo className="ease-first-top__photo" photo={{ ...SCENES[key], alt: '' }} eager fetchPriority="low" />
            </div>
          ))}
        </div>
        <div className="ease-first-top__words">
          <div className="container ease-first-top__in">
           <div className="ease-first-top__column" ref={column}>
            <h1 className="ease-first-top__title t-display" id="ease-first-title">
              <span>{name}</span> <span>{rest.join(' ')}</span>
            </h1>
            <p className="ease-first-top__second t-statement-m">{hero.second}</p>
            <EaseFirstCauses label={hero.label} slides={hero.slides} cause={cause} onCause={onCause} />
            <div className="ease-first-top__calls">
              <Calls isOn={!cause} buttons={[offer]} />
              {hero.slides.map((slide) => (
                <Calls key={slide.key} isOn={slide.key === cause} buttons={slide.buttons} />
              ))}
            </div>
            <p className="ease-first-top__note t-meta">{hero.note}</p>
           </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/** The buttons at rest, or of the one chosen: they lie one over another, and those of one are there. */
function Calls({ isOn, buttons: [first, second] }) {
  return (
    <div className="ease-first-calls" data-on={isOn ? '' : undefined} inert={!isOn}>
      <Button iconAfter={<ArrowIcon />}>{first.label}</Button>
      {second && <Button variant="text" size="sm">{second.label}</Button>}
    </div>
  );
}
