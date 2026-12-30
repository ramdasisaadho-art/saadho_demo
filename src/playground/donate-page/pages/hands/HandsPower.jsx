import { useEffect, useRef } from 'react';
import { Quote } from '#components/Quote.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { HandsTouch } from './HandsTouch.jsx';
import { showsOne } from './showsOne.js';
import { useWorldsWay } from './useWorldsWay.js';
import './hands-power.css';

/** From one to the next: it rests a little at both ends, so that one can read, and never quite stands still. */
const soft = (t) => 0.3 * t + 0.7 * t * t * (3 - 2 * t);
/** How near her hand is with each of the words: the first, the four of them, and at the last it touches him. */
const NEAR = [0, 0.3, 0.55, 0.79, 1];

/**
 * What giving does to the one who gives. The photograph is large in the window, and under it the words, one after another in one place; with each of the four her hand
 * comes nearer to his forehead, and touches it at "Dissolves the ego". words: words.dana
 */
export function HandsPower({ words }) {
  const touch = useRef(null);
  const paper = useRef(null);
  const head = useRef(null);
  const intro = useRef(null);
  const list = useRef(null);
  /** How far down the words of each begin: the paper is only as high as they need it, and the photograph has the rest. */
  const tops = useRef([0, 0, 0]);

  const { room, stage, again } = useWorldsWay(NEAR.length, (at) => {
    const i = Math.min(Math.floor(at), NEAR.length - 2);
    const to = soft(at - i);
    const between = (of) => of(i) + (of(i + 1) - of(i)) * to;
    touch.current.comes(between((k) => NEAR[k]));
    paper.current.style.setProperty('--top', `${between((k) => tops.current[Math.min(k, 2)]).toFixed(1)}px`);
    const [first, ...others] = list.current.children;
    showsOne([head.current, [intro.current, first], ...others], i + to);
  });

  useEffect(() => {
    const parts = [head.current, intro.current, list.current];
    const watch = new ResizeObserver(() => {
      tops.current = parts.map((el) => el.offsetTop);
      again();
    });
    [stage.current, ...parts].forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [again, stage]);

  return (
    <section id="power" className="hands-power" style={{ '--steps': NEAR.length - 1 }} aria-labelledby={headingId('power')}>
      <div ref={room} className="hands-power__room" />
      <div ref={stage} className="hands-power__stage">
        <HandsTouch ref={touch} className="hands-power__view" sizes="(min-width: 861px) 100vw, 160vw" />
        <span className="hands-edge" aria-hidden="true" />
        <div className="hands-power__words">
          <span ref={paper} className="hands-power__paper" aria-hidden="true" />
          <header ref={head} className="hands-power__one hands-power__head">
            <p className="hands-power__eyebrow t-label">{words.eyebrow}</p>
            <p className="hands-power__sanskrit t-hindi" lang="sa">{words.sanskrit}</p>
            <h2 className="hands-power__title t-title" id={headingId('power')}>{words.heading}</h2>
            <Quote className="hands-power__quote" quote={words.quote.text} name={words.quote.name} size="s" />
          </header>
          <div className="hands-power__what">
            <p className="hands-power__one hands-power__intro t-body-s" ref={intro}>{words.intro}</p>
            <ol ref={list} className="hands-power__list" role="list">
              {words.items.map(({ title, hindi, text }) => (
                <li key={title} className="hands-power__one">
                  <h3 className="t-title-s">{title} <span className="hands-power__hindi t-body-s" lang="hi">{hindi}</span></h3>
                  <p className="hands-power__text t-body">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
