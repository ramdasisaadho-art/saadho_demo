import { useId } from 'react';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { CardsSteps } from './CardsSteps.jsx';
import { WAY } from './photos.js';
import { useRow } from './useRow.js';
import './cards-power.css';

/**
 * The inner power of Dāna: one photograph, wider than a phone, of four who walk to those they give to. A finger moves along it in four steps, one for
 * each gift. The four names always stand under it: the one whose place it is is lit and says its words, and a press on another leads there. On a
 * laptop the photograph is seen whole, and each of the four says its words.
 * words: words.dana;  hint: words.hero.hint
 */
export function CardsPower({ words, hint }) {
  const id = useId();
  const { items } = words;
  const row = useRow(items.length);
  return (
    <section id="power" className="dana-cards-power" aria-labelledby={headingId('power')}>
      <div className="container dana-cards-power__head">
        <div>
          <p className="dana-cards-power__sanskrit t-hindi" lang="sa">{words.sanskrit}</p>
          <p className="dana-cards-power__eyebrow t-label">{words.eyebrow}</p>
          <h2 className="dana-cards-power__title t-title" id={headingId('power')}>{words.heading}</h2>
        </div>
        <p className="dana-cards-power__intro t-lede">{words.intro}</p>
      </div>
      <div className="dana-cards-power__view no-bar" ref={row.view} onScroll={row.onScroll} onPointerDown={row.onTouch}>
        <div className="dana-cards-power__way">
          <Photo photo={WAY} sizes="(min-width: 1024px) 100vw, 1000px" />
          {items.map(({ title }, i) => <span key={title} className="dana-cards-power__stop" style={{ '--i': i }} data-stop />)}
        </div>
      </div>
      <div className="container">
        <CardsSteps row={row} count={items.length} label={hint} />
        <ol className="dana-cards-power__gifts" onKeyDown={row.onKeyDown}>
          {items.map(({ title, hindi, text }, i) => {
            const isHere = i === row.at;
            return (
              <li key={title} className={cx('dana-cards-power__gift', isHere && 'is-here')}>
                <h3 className="dana-cards-power__name">
                  <button type="button" className="dana-cards-power__to" aria-expanded={isHere} aria-controls={`${id}${i}`} onClick={() => row.go(i)}>
                    <Name title={title} hindi={hindi} />
                  </button>
                  <span className="dana-cards-power__told"><Name title={title} hindi={hindi} isLarge /></span>
                </h3>
                <p className="dana-cards-power__text t-body" id={`${id}${i}`}>{text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

const Name = ({ title, hindi, isLarge }) => (
  <>
    <span className="dana-cards-power__hindi t-hindi" lang="hi">{hindi}</span>
    <span className={isLarge ? 't-heading' : 't-statement-s'}><span className="dana-cards-power__word">{title}</span></span>
  </>
);
