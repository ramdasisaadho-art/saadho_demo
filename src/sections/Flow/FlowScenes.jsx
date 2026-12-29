import { useRef } from 'react';
import { island } from '#lib/island.jsx';
import { cx } from '#lib/cx.js';
import { coverSizes, cutBy } from '#lib/coverSizes.js';
import { useArrivals, useReducedMotion } from '#lib/hooks.js';
import { litWhenLoaded } from '#components/arrive/litWhenLoaded.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { BarIcon } from '#components/icons/BarIcon.jsx';
import { PaintedIcon } from '#components/icons/PaintedIcon.jsx';
import { PAINTED_ICONS, PAINTED_SIZES } from '#components/icons/paintedIcons.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { NightPainting } from '#sections/parts/NightPainting.jsx';
import { focusVars } from '#sections/parts/focusVars.js';
import emberMark from '#assets/marks/ember.svg?url';
import threadMark from '#assets/marks/thread.svg?url';
import { useMarkAt } from './useMarkAt.js';
import { useSunrise } from './useSunrise.js';
import '#sections/parts/section-item.css';
import './flow-scenes.css';

/**
 * Flow as the night's scenes (the client's concept): the night told
 * in small paintings, each moment's `backdrop` glowing in the dark by its words. The moments
 * hang on one thread of the brush down the left, each marked by an ember laid across it, the
 * concept's own copper thread and gold ember (assets/marks), and the culmination by the brush's flame. As a moment is
 * reached its words come up from the dark and its ember is put down, then the thread runs on
 * from it toward the next moment; its painting is lit as it comes into view. A moment is
 * reached as it comes up low on the screen and stays so (useArrivals); moments reached
 * together follow one another. All of it happens once, on the way down: a moment or a
 * painting the reader did not see coming (gone by in a jump, above the screen when
 * the page opened) is simply there (data-arrived="still"), so going back up shows the night
 * plainly.
 *
 * The section's `backdrop`, a painting of the night's end, is its foot, the dawn, edge to
 * edge: reaching up behind the culmination's scene so its clouds rise out of the sunrise, the
 * night turns to first light and runs on into the section below (the dawn's paper, the sand or
 * the paper, or the night's bark). With a size (`width`, `height`) the dawn takes the
 * painting's shape across the screen, so a wide painting lies low on a laptop (never taller
 * than the design's dawn, never lower than a phone's floor). Without a backdrop the night ends
 * on its own, as a night section does.
 *
 * `sunrise` (a design's prop, not the content's: `designs` in flow.js) makes that
 * dawn a sunrise the reader scrolls through: as it comes up the screen the sky over it stays
 * night, while the sun's own light comes up in the fold of the mountains where its focus is,
 * then swells, spreads along the ridges and rises a little over them, and the night lifts from
 * the horizon upward. Once, on the way down: it never sets again (useSunrise), and a dawn
 * reached unseen, or under reduced motion, has simply risen.
 *
 * The scenes are painted for it: a small subject
 * low and to the right, the left third empty night, the edges the night it falls to
 * (--night-deep). On a phone a scene sits under its words, its mist rising behind them. Where
 * the section is wide enough, the scenes take turns either side of the thread and the words
 * (`layout` 'alternate'), each centred on its words and placed by its own focus, so one on the
 * left reads as well as one on the right; until both sides have the room, and in `beside`, each
 * lies to the right of its words. A moment without a painting is its words alone. The
 * section's `icon` (a drawing of the bottom bar's, icons/BarIcon, or a small painting,
 * icons/PaintedIcon) marks every moment in the ember's place, on a coin, and `lastIcon` (a small
 * painting) the culmination in the flame's; a small painting is lit once its coin is there, and the culmination's
 * has a dawn round it. The design sets the layout, how large the marks are and whether they stand alone.
 * Reduced motion: everything shown and lit, nothing travels.
 */
export function FlowScenes({ id, eyebrow, title, intro, icon, lastIcon, moments, backdrop, sunrise = false, layout = 'alternate', startLeft = false, iconSize, noRing }) {
  const items = useRef([]);
  const marks = useRef([]);
  const reducedMotion = useReducedMotion();
  const walk = useArrivals(items);
  useMarkAt(items, marks, moments.length);
  const reached = reducedMotion ? moments.length : walk.reached;
  const last = moments.length - 1;
  // Where the scenes take turns either side, every other painting lies on the left (the first,
  // with `startLeft`, its words then on the right): counted by painting, so moments without
  // one never leave two in a row on the same side
  let painted = 0;
  const onLeft = moments.map((m) => Boolean(m.backdrop || m.photos.length) && painted++ % 2 === (startLeft ? 0 : 1));
  return (
    <Section
      id={id}
      surface="night"
      column={false}
      runsOn={Boolean(backdrop)}
      className={cx(
        'flow-scenes',
        icon && 'flow-scenes--coin',
        icon in PAINTED_ICONS && 'flow-scenes--painted',
        icon && noRing && 'flow-scenes--bare',
        moments.some((m) => m.photos.length) && 'flow-scenes--photos',
      )}
      style={{ '--coin-scale': PAINTED_SIZES[iconSize] }}
    >
      <SectionHead id={id} eyebrow={eyebrow} title={title} intro={intro} align="center" wide />
      <div className="flow-scenes__frame">
        <ol className={cx('flow-scenes__moments', layout === 'alternate' && 'flow-scenes__moments--alternate')}>
          {moments.map((m, i) => {
            const culmination = i === last;
            const drawing = culmination ? lastIcon : icon;
            return (
              <li
                key={i}
                ref={(el) => (items.current[i] = el)}
                className={cx(
                  'flow-scenes__moment',
                  culmination && 'flow-scenes__moment--culmination',
                  m.photos.length > 0 && 'flow-scenes__moment--photo',
                  onLeft[i] && 'flow-scenes__moment--left',
                  i < reached && 'is-reached',
                )}
                style={{ '--i': i, '--from': walk.from }}
              >
                {/* On down to the next moment, painted on as this one is reached */}
                {!culmination && (
                  <span className="flow-scenes__thread" aria-hidden="true" data-arrived={walk.mark(i)}>
                    <img className={cx('flow-scenes__stroke', i < reached && 'is-drawn')} src={threadMark} alt="" />
                  </span>
                )}
                <span ref={(el) => (marks.current[i] = el)} className="flow-scenes__mark" aria-hidden="true" data-arrived={walk.mark(i)}>
                  {icon ? (
                    <span className={cx('flow-scenes__coin', i < reached && 'is-drawn')}>
                      {drawing in PAINTED_ICONS ? (
                        <PaintedIcon name={drawing} className="flow-scenes__coin-painting" />
                      ) : culmination ? (
                        <Ornament className="flow-scenes__ember" name="flame" drawn={i < reached} />
                      ) : (
                        <BarIcon name={icon} className="flow-scenes__coin-icon" />
                      )}
                    </span>
                  ) : culmination ? (
                    <Ornament className="flow-scenes__ember" name="flame" drawn={i < reached} />
                  ) : (
                    <img className={cx('flow-scenes__ember flow-scenes__ember--painted', i < reached && 'is-drawn')} src={emberMark} alt="" />
                  )}
                </span>
                {m.time && (
                  <p className="flow-scenes__time section-item__label t-label" data-arrived={walk.mark(i)}>
                    {m.time}
                  </p>
                )}
                <h3 className="flow-scenes__name section-item__name t-heading-l" data-arrived={walk.mark(i)}>
                  {m.name}
                </h3>
                {m.text && (
                  <p className="flow-scenes__text section-item__words t-body" data-arrived={walk.mark(i)}>
                    {m.text}
                  </p>
                )}
                {/* Its painting, lit as it comes into view. Fetched with the page, after what matters
                    first: small, and never late, however fast the reader comes back up to it */}
                {m.backdrop && <NightPainting className="flow-scenes__scene" backdrop={m.backdrop} sizes="(min-width: 48rem) 42rem, clamp(34rem, 150vw, 44rem)" eager fetchPriority="low" />}
                {m.photos.length > 0 && <Photos photos={m.photos} arrived={i < reached} mark={walk.mark(i)} />}
              </li>
            );
          })}
        </ol>
      </div>
      {backdrop && <Dawn backdrop={backdrop} sunrise={sunrise} />}
    </Section>
  );
}

/** The section's foot, its painting of the night's end framed on its focus and, with a size,
    shaped by it; with `sunrise`, the night over it and the sun's light, which rise as it is
    scrolled through (useSunrise). */
function Dawn({ backdrop, sunrise }) {
  const ref = useRef(null);
  const sun = useSunrise(ref, sunrise);
  // Both the same, so that one picture does for both
  const sizing = { sizes: backdrop.srcSet && coverSizes(backdrop, '100vw', '26rem'), srcSet: backdrop.srcSet };
  return (
    <div
      ref={ref}
      className={cx(
        'flow-scenes__dawn',
        backdrop.width && 'flow-scenes__dawn--shaped',
        sunrise && 'flow-scenes__dawn--sunrise',
        sun.risen && 'is-risen',
      )}
      aria-hidden="true"
      data-arrived={sun.still ? 'still' : undefined}
      style={{
        ...focusVars(backdrop),
        ...(backdrop.width && { '--dawn-shape': backdrop.height / backdrop.width }),
      }}
    >
      <img ref={litWhenLoaded} className="flow-scenes__daybreak" {...sizing} src={backdrop.src} alt="" fetchPriority="low" decoding="async" />
      {sunrise && (
        <>
          <span className="flow-scenes__night" />
          <img
            className="flow-scenes__daybreak flow-scenes__daybreak--fold"
            {...sizing}
            src={backdrop.src}
            alt=""
            fetchPriority="low"
            decoding="async"
          />
          <span className="flow-scenes__sun" />
        </>
      )}
    </div>
  );
}

/** How wide the k-th of a moment's photographs is drawn: one alone, and the first of three, are the large ones (flow-scenes.css). They stand
    square, so a wide one is cut at its sides. */
const sizesOf = (photo, count, k) => {
  const [wide, narrow] = count === 1 ? [24, 10] : count === 3 && k === 0 ? [24, 18] : [15, 10];
  const cut = cutBy(photo, 1);
  return `(min-width: 48rem) ${wide * cut}rem, ${narrow * cut}rem`;
};

/** A moment's photographs, small, in one frame under its words or across from them: one,
    two side by side, or three with the first across the top. They come up with their moment, or
    are there at once when it was reached unseen; one still on its way then, once it is there. */
function Photos({ photos, arrived, mark }) {
  return (
    <div
      className={cx('flow-scenes__photos', `flow-scenes__photos--${photos.length}`, arrived && 'is-lit')}
      data-arrived={mark}
    >
      {photos.map((p, k) => (
        <img
          key={k}
          ref={litWhenLoaded}
          sizes={p.srcSet && sizesOf(p, photos.length, k)}
          srcSet={p.srcSet}
          src={p.src}
          alt={p.alt}
          width={p.width}
          height={p.height}
          loading="lazy"
          decoding="async"
          style={p.position ? { objectPosition: p.position } : undefined}
        />
      ))}
    </div>
  );
}

export default island(FlowScenes);
