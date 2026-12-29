import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Photo } from '#components/Photo.jsx';
import { over, under } from '#lib/around.js';
import { cx } from '#lib/cx.js';
import { useEscape } from '#lib/hooks.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import Video from '../../given/Video.jsx';
import { bringIn, glide } from './glide.js';
import { photoOf } from './photos.js';
import './among-people.css';

/**
 * Whom one sees for each of the six, in their order. On the site the content names them.
 *   photo   the whole scene, 3 : 2, as it is once it is open
 *   x, y    where in it the person is, as a share of it;  close: how much nearer one stands to them before
 *   side    where in the row the scene opens, 0 left or 1 right: where the person has the least way to go
 *   wide    the photograph is wider than the scene and runs out of it at the left, so that nobody there is cut in half
 */
const PEOPLE = [
  { photo: photoOf('seva-winter-drive', '50% 22%'), x: 0.27, y: 0.58, close: 1.29, side: 0 },
  { photo: photoOf('seva-moment-8551', '50% 50%'), x: 0.185, y: 0.62, close: 1.32, side: 0 },
  { photo: photoOf('seva-field', '50% 50%'), x: 0.715, y: 0.5, close: 1.5, side: 0 },
  { photo: photoOf('seva-moment-8520', '100% 50%'), x: 0.3, y: 0.43, close: 1.2, side: 1, wide: true },
  { photo: photoOf('seva-moment-ghat-shawl', '50% 54%'), x: 0.69, y: 0.59, close: 1.3, side: 1 },
  { photo: photoOf('garden-satsang', '50% 50%'), x: 0.6, y: 0.47, close: 1.5, side: 1 },
];
const SIZES = '(min-width: 1000px) 63vw, 100vw';

/** How seva transforms you: six people side by side. One that is pressed hardly moves, and the whole scene they are in opens round them. Under them the video. */
export function AmongPeople({ eyebrow, heading, intro, items, video }) {
  return (
    <Section id="transforms" surface="sand" column={false} className="among-ground">
      <SectionHead id="transforms" align="center" eyebrow={eyebrow} title={heading} intro={intro} />
      <People items={items} />
      <div className="among-film">
        <div className="among-film__video"><Video /></div>
        <MoreLink className="among-film__watch" hint={video.watch} label={video.title} href={video.href} />
      </div>
    </Section>
  );
}

function People({ items }) {
  const id = useId();
  const row = useRef(null);
  const [open, setOpen] = useState(null);

  /** Another one, or none (null). */
  const turnTo = (next) => {
    const list = row.current;
    const all = [...list.children];
    const things = [...all, ...list.querySelectorAll('.among-person__name'), ...under(list), ...over(list)];
    glide(things, () => flushSync(() => setOpen(next)), { keeps: all[next ?? open], lasts: '--dur-bloom' });
    if (next !== null) bringIn(all[next]);
  };
  useEscape(open !== null, () => turnTo(null));

  return (
    <div className="among-row">
      <ol className="among-people" ref={row} data-open={open !== null || undefined}>
        {items.map(({ title, text }, i) => {
          const { photo, x, y, close, side, wide } = PEOPLE[i];
          const isOpen = i === open;
          // Those in its own row, where there are two in a row, and where there are three
          const beside = open !== null && [2, 3].filter((n) => Math.floor(i / n) === Math.floor(open / n)).map((n) => `is-in-its-${n}`);
          return (
            <li key={title} className={cx('among-person', isOpen && 'is-open', ...(beside || []))} style={{ '--x': x, '--y': y, '--close': close, '--side': side }}>
              <span className={cx('among-person__scene', wide && 'among-person__scene--wide')}>
                <Photo photo={photo} sizes={SIZES} />
              </span>
              <h3 className="among-person__name t-heading">
                <button type="button" className="among-person__button" aria-expanded={isOpen} aria-controls={`${id}${i}`} onClick={() => turnTo(isOpen ? null : i)}>
                  <span className="among-person__title">
                    {title}&nbsp;<ArrowIcon className="icon-arrow--sm" />
                  </span>
                  <PenIcon name="close" className="among-person__close" />
                </button>
              </h3>
              <div className="among-person__said" id={`${id}${i}`} inert={!isOpen}>
                <p className="among-person__large t-title" aria-hidden="true">{title}</p>
                <p className="t-body">{text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
