import { useRef } from 'react';
import { island } from '#lib/island.jsx';
import { cx } from '#lib/cx.js';
import { useArrivals } from '#lib/hooks.js';
import { StrokesAround } from '#components/StrokesAround.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { StepBead, StepFlame, StepThread } from '#components/icons/StepMark.jsx';
import { GROWTH, growthOf, PETALS } from '#components/icons/growth.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { SectionCta } from '#sections/parts/SectionCta.jsx';
import { useRowFits } from './useRowFits.js';
import { ProcessFigure } from './ProcessFigure.jsx';
import './process-line.css';

/** The line under what is painted for the steps: the brush's stroke, in every icon set. */
const Earth = (props) => <Ornament {...props} name="rule-l" />;

/**
 * Process on one line: the steps stand as quiet columns of type on the sand, joined by one fine
 * stroke of the brush, a dot put down at each step and the flame at the last, the arrival, in
 * the clay. The way and its marks are all there is to see besides the words: no numbers, no
 * boxes, so the page's paintings above and below keep their weight. Each step is its label in
 * the clay, its title in the serif and its words.
 *
 * Side by side while they fit (useRowFits: measured, so more steps or longer words stack), the
 * line running over the columns and each step centred under its mark, on the section's axis as
 * its head is; otherwise one under another, set from their marks, the line running down beside
 * them.
 *
 * As the reader comes to the steps (useArrivals), the stroke is drawn from one mark to the next
 * and each mark put down as it reaches it, steps reached together one after another; once, on
 * the way down: a step passed unseen, or reached in a leap, is simply there (data-arrived). The
 * words are always there to be read.
 *
 * stacked: how it stands when it doesn't fit a row, 'line' (the default: the line running down
 *          beside the steps) or 'centred' (one centred axis, a step set off from the last by the
 *          brush's divider, the arrival's with its flame in the middle).
 * ground: lays the section's `backdrop` (the content's: a very pale painting, the misty Himalaya)
 *          behind the whole section from edge to edge, on the paper it is painted on, the steps
 *          over its sky and peaks (line-misty). Without a backdrop there is none.
 * Figure: what sets a step's figure (the study pages try others: studies/process/prices.js).
 * drawings: 'petals' opens a little flower along a fine thread. With 'seed-to-lotus' the plants
 *          grow from the stroke of earth joining them. The last has a little light behind it.
 * markers: other ornaments in step order, used when there is one for every step. False leaves the words alone.
 * Reduced motion: nothing travels; the strokes fade in where they would be drawn.
 */
export function ProcessLine({ id, eyebrow, title, titleEm, intro, steps, cta, note, backdrop, ground = false, stacked = 'line', Figure = ProcessFigure, drawings, markers, className }) {
  const list = useRef(null);
  const items = useRef([]);
  const row = useRowFits(list);
  const walk = useArrivals(items);
  const last = steps.length - 1;
  const centred = stacked === 'centred';
  const painted = ground && Boolean(backdrop);
  const marked = markers !== false;
  const growing = marked && drawings === 'seed-to-lotus';
  const petals = marked && drawings === 'petals';
  const signs = growing || petals ? growthOf(steps.length, petals ? PETALS : GROWTH) : markers;
  const illustrated = signs?.length === steps.length;
  const Thread = illustrated ? Earth : StepThread;
  return (
    <Section
      id={id}
      surface="sand"
      column={false}
      foot={painted ? backdrop : undefined}
      className={cx(
        'process-line',
        centred && 'process-line--centred',
        painted && 'process-line--ground',
        illustrated && 'process-line--illustrated',
        growing && 'process-line--growing',
        petals && 'process-line--fine',
        className,
      )}
    >
      <SectionHead id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} align="center" className="process-line__head" />
      <ol
        ref={list}
        className="process-line__steps"
        // The browser's to say, before React and after (rowFits.js, useRowFits)
        data-layout="column"
        suppressHydrationWarning
        style={{ '--from': walk.from }}
      >
        {steps.map((s, i) => {
          const arrival = i === last;
          // What is painted for the steps stays as it is, and the line it grows from; the plain line is the icon set's (StepMark.jsx)
          const Marker = illustrated ? Ornament : arrival ? StepFlame : StepBead;
          return (
            <li
              key={i}
              ref={(el) => (items.current[i] = el)}
              className={cx('process-line__step', !s.label && 'process-line__step--bare')}
              style={{ '--i': i }}
            >
              {marked && (
                <span className="process-line__mark" data-arrived={walk.mark(i)} aria-hidden="true">
                  {growing && arrival && <span className={cx('process-line__light', i < walk.reached && 'is-lit')} />}
                  <Marker
                    className={cx('process-line__marker', arrival && 'process-line__marker--arrival')}
                    name={signs?.[i]}
                    drawn={i < walk.reached}
                  />
                </span>
              )}
              {/* Stacked and centred, the brush's divider stands in the marks' place between steps */}
              {marked && centred && i > 0 && (
                <StrokesAround className="process-line__divider" drawn={i < walk.reached} aria-hidden="true">
                  <Marker className={cx('process-line__dab', arrival && 'process-line__dab--arrival')} name={signs?.[i]} drawn={i < walk.reached} />
                </StrokesAround>
              )}
              {/* The stroke on to the next step's mark, drawn as that step is reached */}
              {marked && !arrival && (
                <span className="process-line__leg" data-arrived={walk.mark(i + 1)} aria-hidden="true">
                  <Thread className="process-line__stroke" stretch={row || 'down'} drawn={i + 1 < walk.reached} />
                </span>
              )}
              {s.label && <p className="process-line__label t-label">{s.label}</p>}
              <h3 className="process-line__title t-heading">{s.title}</h3>
              {(s.text || s.figure) && (
                <div className="process-line__text">
                  {s.text && <p className="t-body">{s.text}</p>}
                  {s.figure && <Figure figure={s.figure} />}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <SectionCta cta={cta} note={note} />
    </Section>
  );
}

export default island(ProcessLine);
