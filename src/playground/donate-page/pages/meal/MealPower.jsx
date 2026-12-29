import { useRef } from 'react';
import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { cx } from '#lib/cx.js';
import { CarouselControls } from '#sections/parts/CarouselControls.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section.css';
import { POWER } from './photos.js';
import { useDissolve } from './useDissolve.js';
import './meal-power.css';

/**
 * "Dāna transforms the one who gives": four faces, one large photograph at a time, and what it says low on it. A finger draws the next one over it with a
 * soft edge; the arrows and the dots, and on a laptop the four names beside it, bring it by themselves. words: words.dana
 */
export function MealPower({ words }) {
  const { items } = words;
  const stage = useRef(null);
  const names = useRef([]);
  const { at, near, go, layer } = useDissolve(stage, items.length);

  function onKeyDown(e) {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const to = (at + by + items.length) % items.length;
    go(to, by);
    names.current[to].focus();
  }

  return (
    <section id="power" className="program-section meal-power" aria-labelledby={headingId('power')}>
      <div className="container meal-power__in">
        <SectionHead
          id="power"
          className="meal-power__head"
          eyebrow={<>{words.eyebrow} <span className="meal-power__verse" lang="hi">{words.sanskrit}</span></>}
          title={words.heading}
          intro={words.intro}
        />
        <div className="meal-power__names" role="tablist" aria-orientation="vertical" aria-label={words.heading} onKeyDown={onKeyDown}>
          {items.map(({ title, hindi }, i) => (
            <button
              key={title}
              ref={(el) => { names.current[i] = el; }}
              type="button"
              role="tab"
              id={`meal-power-${i}`}
              className="meal-power__name t-heading"
              aria-selected={i === at}
              aria-controls={`meal-power-${i}-says`}
              tabIndex={i === at ? 0 : -1}
              onClick={() => go(i)}
            >
              <span>{title}</span> <span className="meal-power__hindi t-meta" lang="hi">{hindi}</span>
            </button>
          ))}
        </div>
        <div className="meal-power__stage" ref={stage} data-nav="picture">
          <div className="meal-power__photos">
            {POWER.map((photo, i) => (
              <div key={photo.name} ref={layer(i)} className="meal-power__photo" data-key={photo.name} aria-hidden={i !== at || undefined} style={i === 0 ? { zIndex: 1 } : undefined}>
                {near.has(i) && <Photo photo={photo} sizes="(min-width: 861px) 60vw, 200vw" />}
              </div>
            ))}
          </div>
          <div className="meal-power__told">
            {items.map(({ title, hindi, text }, i) => (
              <div key={title} id={`meal-power-${i}-says`} role="tabpanel" aria-labelledby={`meal-power-${i}`} className={cx('meal-power__one', i === at && 'is-on')} inert={i !== at}>
                <h3 className="meal-power__title t-title-s">{title} <span className="meal-power__hindi t-meta" lang="hi">{hindi}</span></h3>
                <p className="meal-power__text t-body-s">{text}</p>
              </div>
            ))}
          </div>
          <CarouselControls
            className="meal-power__controls"
            labels={items.map(({ title }) => title)}
            isOn={(i) => i === at}
            onStep={(dir) => go(at + dir)}
            onGo={(i) => go(i)}
            atStart={at === 0}
            atEnd={at === items.length - 1}
          />
        </div>
      </div>
      <div className="container">
        <Quote className="meal-power__quote" quote={words.quote.text} name={words.quote.name} size="l" align="center" marks />
      </div>
    </section>
  );
}
