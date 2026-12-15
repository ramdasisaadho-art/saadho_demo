import { useId, useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useInView } from '../../../lib/hooks.js';
import { Emblem } from '../../icons/Emblem.jsx';
import { Ornament } from '../../icons/Ornament.jsx';
import { Lamplight } from '../Lamplight.jsx';
import { Section } from '../Section.jsx';
import { Lines } from '../Lines.jsx';
import { SectionHead } from '../SectionHead.jsx';
import { SectionCta } from '../SectionCta.jsx';
import { useChoice } from './useChoice.js';
import './list-focus.css';

/**
 * A list held one experience at a time, on the night: the chosen one's emblem large in a
 * lamp's light, painted on afresh each time it is chosen, with its name and its sentence under
 * it; beneath them, every experience's emblem small, strung on one stroke of the brush like
 * the beads of a mala. The reader touches a bead to bring that experience into the light,
 * swipes the light sideways for the next, or, by keyboard, moves along the beads with the
 * arrow keys (a tablist). So the whole list is seen at once, as signs, and read one at a
 * time, and the section stays about one phone screen tall, however many there are. The
 * light holds the tallest experience's room, so nothing below it moves as the choice changes.
 * Same props as ListPlain; an item's `name` heads it, and without one its sentence is alone.
 */
export function ListFocus({ id, eyebrow, title, intro, items, outro, cta }) {
  const base = useId();
  const tabs = useRef([]);
  const stage = useRef(null);
  const seen = useInView(stage, 0.5);
  const { current, choose, onTabKey, swipe } = useChoice(items.length, tabs);
  const tabId = (i) => `${base}-tab-${i}`;
  const panelId = (i) => `${base}-panel-${i}`;
  const many = items.length > 1;

  return (
    <Section id={id} surface="night" className="list-focus">
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} introRole="statement-xs" align="center" />
      <div ref={stage} className="list-focus__stage" {...(many ? swipe : null)}>
        {items.map((item, i) => {
          const on = i === current;
          return (
            <div
              key={i}
              id={panelId(i)}
              className={cx('list-focus__panel', on && 'is-current')}
              role={many ? 'tabpanel' : undefined}
              aria-labelledby={many ? tabId(i) : undefined}
              inert={!on}
            >
              {item.emblem && (
                <span className="list-focus__light">
                  <Lamplight lit={seen && on} />
                  <Emblem className="list-focus__emblem" name={item.emblem} drawn={seen && on} />
                </span>
              )}
              {item.name && <h3 className="list-focus__name t-heading">{item.name}</h3>}
              <p className="list-focus__text t-statement-m">{item.text}</p>
            </div>
          );
        })}
      </div>
      {many && (
        <div className="list-focus__mala">
          <Ornament className="list-focus__thread" name="rule-l" stretch />
          <div className="list-focus__beads" role="tablist" aria-label={title} onKeyDown={onTabKey}>
            {items.map((item, i) => (
              <button
                key={i}
                ref={(el) => (tabs.current[i] = el)}
                type="button"
                role="tab"
                id={tabId(i)}
                className={cx('list-focus__bead', i === current && 'is-current')}
                aria-selected={i === current}
                aria-controls={panelId(i)}
                aria-label={item.name ?? item.text}
                tabIndex={i === current ? 0 : -1}
                onClick={() => choose(i)}
              >
                {item.emblem ? (
                  <Emblem className="list-focus__sign" name={item.emblem} drawn={seen} />
                ) : (
                  <Ornament className="list-focus__dot" name="dot" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
      {cta && <SectionCta cta={cta} />}
      {outro && <p className="list-focus__outro t-body"><Lines value={outro} /></p>}
    </Section>
  );
}
