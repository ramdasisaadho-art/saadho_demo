import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Photo } from '#components/Photo.jsx';
import { TalkFilm } from '#components/talks/TalkFilm.jsx';
import { over, under } from '#lib/around.js';
import { cx } from '#lib/cx.js';
import { bringIn, glide } from '#lib/glide.js';
import { useEscape } from '#lib/hooks.js';
import { island } from '#lib/island.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/ground-grows.css';
import './people-row.css';

const SIZES = '(min-width: 1000px) 63vw, 100vw';

/**
 * People side by side, six in a row. One that is pressed hardly moves, and the whole scene they are in opens round them. Under them a video.
 * items: [{ title, text, person }]. person:
 *   photo   the whole scene, 3 : 2, as it is once it is open
 *   x, y    where in it the person is, as a share of it;  close: how much nearer one stands to them before
 *   side    where in the row the scene opens, 0 left or 1 right: where the person has the least way to go
 *   wide    the photograph is wider than the scene and runs out of it at the left, so that nobody there is cut in half
 * video: { talk, words, resume, label, title, href }: a talk (TalkFilm), and the link to its page
 */
export function PeopleRow({ id, eyebrow, title, titleEm, intro, items, video }) {
  return (
    <Section id={id} surface="sand" column={false} className="ground-grows">
      <SectionHead id={id} align="center" eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} />
      <People items={items} />
      {video && (
        <div className="people-film">
          <div className="people-film__video"><TalkFilm talk={video.talk} words={video.words} resume={video.resume} /></div>
          <MoreLink className="people-film__watch" hint={video.label} label={video.title} href={video.href} />
        </div>
      )}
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
    const things = [...all, ...list.querySelectorAll('.people-row__name'), ...under(list), ...over(list)];
    glide(things, () => flushSync(() => setOpen(next)), { keeps: all[next ?? open], lasts: '--dur-bloom' });
    if (next !== null) bringIn(all[next]);
  };
  useEscape(open !== null, () => turnTo(null));

  return (
    <div className="people-row">
      <ol className="people-row__all" ref={row} data-open={open !== null || undefined}>
        {items.map(({ title, text, person: { photo, x, y, close, side, wide } }, i) => {
          const isOpen = i === open;
          // Those in its own row, where there are two in a row, and where there are three
          const beside = open !== null && [2, 3].filter((n) => Math.floor(i / n) === Math.floor(open / n)).map((n) => `is-in-its-${n}`);
          return (
            <li key={title} className={cx('people-row__person', isOpen && 'is-open', ...(beside || []))} style={{ '--x': x, '--y': y, '--close': close, '--side': side }}>
              <span className={cx('people-row__scene', wide && 'people-row__scene--wide')}>
                <Photo photo={photo} sizes={SIZES} />
              </span>
              <h3 className="people-row__name t-heading">
                <button type="button" className="people-row__button" aria-expanded={isOpen} aria-controls={`${id}${i}`} onClick={() => turnTo(isOpen ? null : i)}>
                  <span className="people-row__title">
                    {title}&nbsp;<ArrowIcon className="icon-arrow--sm" />
                  </span>
                  <PenIcon name="close" className="people-row__close" />
                </button>
              </h3>
              <div className="people-row__said" id={`${id}${i}`}>
                <p className="people-row__large t-title" aria-hidden="true">{title}</p>
                <p className="t-body">{text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default island(PeopleRow);
