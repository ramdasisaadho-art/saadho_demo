import { flushSync } from 'react-dom';
import { arrives } from '#components/arrive/arrives.js';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { say } from '#lib/talks/tell.js';
import { ms, prefersReducedMotion, px, token } from '#lib/motion.js';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { BesidePart } from './BesidePart.jsx';
import './beside-transforms.css';

/** Room between the video and the point under it, in px. */
const AIR = 20;

/**
 * How seva transforms you: six points, which are six moments of a talk. A press on one plays the video from there; the one he is speaking of
 * stands in full ink, a line beside it says how far he has come, and the others step back.
 * words: `transforms`;  moments: useMoments();  film: the video, where it stands over the points (on a phone);  onPlay: before it plays
 */
export function BesideTransforms({ words, moments: { film: video, now, play, told }, film, onPlay }) {
  const { eyebrow, heading, intro, items, playFrom } = words;

  const playPoint = (i) => {
    const place = film && told.current.closest('section').querySelector('.seva-beside-film');
    const wasAway = place && place.getBoundingClientRect().bottom < px('--nav-h');
    onPlay();
    flushSync(() => play(i));
    if (!place) return;
    const calm = prefersReducedMotion();
    const foot = place.getBoundingClientRect().bottom;
    // It had been read past: it comes down from under the header, dark already, and stays there
    if (wasAway) {
      place.getAnimations({ subtree: true }).forEach((one) => one instanceof CSSTransition && one.finish());
      place.animate(calm ? { opacity: [0, 1] } : { transform: ['translateY(-100%)', 'none'] }, { duration: ms('--dur-unfold'), easing: token('--ease') });
    }
    // What was pressed is not to lie under it
    const under = told.current.children[i].getBoundingClientRect().top - foot - AIR;
    if (under < 0) window.scrollBy({ top: under, behavior: calm ? 'instant' : 'smooth' });
  };

  return (
    <BesidePart id="transforms" name="film" over={film}>
      <SectionHead id="transforms" eyebrow={eyebrow} title={heading} intro={intro} className="seva-beside-points__head" />
      <ul className="seva-beside-points" ref={told} data-is={video.on ? video.is : undefined} data-told={now >= 0 || undefined}>
        {items.map(({ title, at, text }, i) => (
          <li key={title} ref={arrives} className="seva-beside-point" data-now={i === now || undefined}>
            <div className="seva-beside-point__head">
              <button type="button" className="seva-beside-point__play t-meta t-strong" aria-describedby={`point-${i}`} aria-current={i === now || undefined} onClick={() => playPoint(i)}>
                <PlayIcon />
                <span aria-hidden="true">{at}</span>
                <span className="visually-hidden">{say(playFrom, { time: at })}</span>
              </button>
              <h3 className="t-heading" id={`point-${i}`}>{title}</h3>
            </div>
            <p className="seva-beside-point__text t-body">{text}</p>
          </li>
        ))}
      </ul>
    </BesidePart>
  );
}
