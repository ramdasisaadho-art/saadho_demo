import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { Ornament } from '../../icons/Ornament.jsx';
import { Section } from '../Section.jsx';
import { SectionHead } from '../SectionHead.jsx';
import { SectionCta } from '../SectionCta.jsx';
import { Lamplight } from '../Lamplight.jsx';
import { whenOf } from './stepDays.js';
import { useWalk } from './useWalk.js';
import './steps-verses.css';

/**
 * Steps as verses (the numbered rows of the Stitch pages, made ours), but led by when each
 * happens rather than by a number: "Day 1", "Days 1 – 42", "Five Sundays", in clay capitals,
 * as a section's label leads its title, and coming up as the reader comes to it, then its title
 * in the serif's heading and its words in the body's sans; between two
 * verses, the brush's divider (rule-left · dot · rule-right) is drawn out from its dab. The last step is the night the others lead to: it
 * is set on a band of night from edge to edge (`data-nav="dark"`, so the header turns smoky
 * over it), and in place of a number it has a lamp: its marker (a flame by default), put down
 * as it is reached, whose light comes up around it and breathes.
 * Night is the section's own here, not a surface: MahaShivRatri is the Great Night, and it is
 * one held moment at the foot of the sand. With nothing after it (no call, no note), the band
 * is the section's foot, so it runs on into a dark section below rather than leaving a strip
 * of sand between them. On a laptop the verses before it stand in a row, over the band. Same
 * props as StepsPlain, plus `span` for the times; of the markers only the last step's is drawn.
 */
export function StepsVerses({ id, eyebrow, title, span, steps, cta, note }) {
  const rows = useRef([]);
  const { reached, from } = useWalk(rows);
  const last = steps.length - 1;
  const nightFoot = last > 0 && !cta && !note;
  return (
    <Section id={id} surface="sand" column={false} className={cx('steps-verses', nightFoot && 'steps-verses--night-foot')}>
      <SectionHead id={id} eyebrow={eyebrow} title={title} align="center" />
      <div className="steps-verses__frame">
        <ol className="steps-verses__steps" style={{ '--from': from }}>
          {steps.map((s, i) => {
            const night = i === last && last > 0;
            const read = i < reached;
            return (
              <li
                key={i}
                ref={(el) => (rows.current[i] = el)}
                className={cx('steps-verses__step', night && 'steps-verses__step--night')}
                data-nav={night ? 'dark' : undefined}
                style={{ '--i': i }}
              >
                {i > 0 && !night && (
                  <span className="steps-verses__divider" aria-hidden="true">
                    <Ornament className="steps-verses__rule" name="rule-left" drawn={read} />
                    <Ornament className="steps-verses__dot" name="dot" drawn={read} />
                    <Ornament className="steps-verses__rule" name="rule-right" drawn={read} />
                  </span>
                )}
                {night ? (
                  <div className="steps-verses__lamp" aria-hidden="true">
                    <span className="steps-verses__glow">
                      <Lamplight lit={read} />
                    </span>
                    <Ornament className="steps-verses__flame" name={s.mark ?? 'flame'} drawn={read} />
                  </div>
                ) : (
                  <p className={cx('steps-verses__when t-label', read && 'is-read')}>{s.label ?? whenOf(s, span)}</p>
                )}
                <h3 className="steps-verses__title t-heading">{s.title}</h3>
                {s.text && <p className="steps-verses__text t-body">{s.text}</p>}
              </li>
            );
          })}
        </ol>
      </div>
      {cta && <SectionCta cta={cta} />}
      {note && <p className="steps-verses__note t-body-s">{note}</p>}
    </Section>
  );
}
