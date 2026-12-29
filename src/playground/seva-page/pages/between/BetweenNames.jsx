import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { stillOf } from '#components/talks/TalkStill.jsx';
import { cx } from '#lib/cx.js';
import '#sections/parts/section.css';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import Video, { TALK } from '../../given/Video.jsx';
import { halves } from './divide.js';
import { fetchNear } from './fetchNear.js';
import { part } from './part.js';
import { photoOf } from './photos.js';
import { WholePhoto } from './WholePhoto.jsx';
import './between-names.css';

/** The photograph in each name, in their order: it stands after the name's first `after` words. near, open: its two cuts (WholePhoto.jsx) */
const IN_NAME = [
  { after: 2, photo: photoOf('seva-winter-drive'), near: { at: '35% 22%', by: 1.7 }, open: '0% 34%' },
  { after: 2, photo: photoOf('seva-beyond-cities'), near: { at: '63% 72%', by: 2.3 }, open: '62% 60%' },
  { after: 2, photo: photoOf('seva-field'), near: { at: '60% 46%', by: 1.5 }, open: '58% 34%' },
  { after: 2, photo: photoOf('seva-hero-8507'), near: { at: '50% 28%', by: 1.35 }, open: '46% 30%' },
  { after: 1, photo: photoOf('seva-moment-ghat-shawl'), near: { at: '44% 42%', by: 1.15 }, open: '50% 66%' },
  { after: 2, photo: photoOf('gurudev-folded-hands'), near: { at: '45% 28%', by: 2.4 }, open: '43% 40%' },
];
const FILM = { after: 3, photo: { src: stillOf(TALK), width: 1280, height: 720, alt: '' }, near: { at: '50% 30%', by: 1.15 }, open: '50% 50%' };
const THE_FILM = 'film';

/**
 * How seva transforms you: six large names, a small photograph in the line of each. Pressed, its words glide apart, and the photograph grows out of
 * the line between them; the one that was open closes at the same time. Last, in a smaller line, the video, which opens and plays the same way.
 * words: `transforms`
 */
export function BetweenNames({ words: { eyebrow, heading, intro, items, video } }) {
  const section = useRef(null);
  const film = useRef(null);
  const [open, setOpen] = useState(0);

  useEffect(() => fetchNear(section.current), []);

  const press = (which) => (e) => {
    const line = e.currentTarget.closest('li');
    const next = which === open ? null : which;
    part(section.current, () => flushSync(() => setOpen(next)), {
      pressed: line.querySelector('[data-glides]'),
      opened: () => (next === null ? null : line),
    });
    // At once: a browser lets a film play only in the press itself
    if (next === THE_FILM) film.current?.play(0);
  };

  return (
    <section id="transforms" ref={section} className="seva-between-names program-section" aria-labelledby="transforms-title">
      <span className="seva-between-ground" data-ground="" />
      <div className="container">
        <div data-glides="">
          <SectionHead id="transforms" align="center" eyebrow={eyebrow} title={heading} intro={intro} className="seva-between-names__head" />
        </div>
        <ol className="seva-between-names__list">
          {items.map(({ title, text }, i) => (
            <Name key={title} id={`transforms-${i + 1}`} title={title} {...IN_NAME[i % IN_NAME.length]} isOpen={open === i} press={press(i)}>
              <p className="seva-between-name__text t-body" id={`transforms-${i + 1}`} data-says="">{text}</p>
            </Name>
          ))}
          <Name
            id="transforms-film"
            className="seva-between-name--film"
            over={<p className="seva-between-name__watch t-label" data-glides="">{video.watch}</p>}
            title={video.title}
            {...FILM}
            sign={<PlayIcon />}
            isOpen={open === THE_FILM}
            press={press(THE_FILM)}
          >
            <div className="seva-between-name__film" id="transforms-film" data-says="">{open === THE_FILM && <Video filmRef={film} />}</div>
          </Name>
        </ol>
      </div>
    </section>
  );
}

/** One name. over: a small line above it;  sign: what lies on the small photograph;  children: what is seen of it only while it is open, with that id */
function Name({ id, className, over, title, after, photo, near, open, sign, isOpen, press, children }) {
  const [first, second] = halves(title, after);
  return (
    <li className={cx('seva-between-name', className, isOpen && 'is-open')}>
      {over}
      <h3 className={cx('seva-between-name__line', className ? 't-title' : 't-display')}>
        <button type="button" className="seva-between-name__press" aria-label={title} aria-expanded={isOpen} aria-controls={id} onClick={press}>
          <Words className="seva-between-name__first">{first}</Words>{' '}
          <WholePhoto photo={photo} near={near} open={open} className="seva-between-name__photo">
            {sign && <span className="seva-between-name__sign">{sign}</span>}
          </WholePhoto>{' '}
          <Words className="seva-between-name__second">{second}</Words>
        </button>
      </h3>
      {children}
    </li>
  );
}

/** Each word by itself, so that a line may break in two on its way. */
const Words = ({ className, children }) => (
  <span className={className}>
    {children.split(' ').flatMap((word, i) => [i > 0 && ' ', <span key={`${word} ${i}`} className="seva-between-name__word" data-glides="">{word}</span>])}
  </span>
);
