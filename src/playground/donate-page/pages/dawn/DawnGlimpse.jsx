import { useLayoutEffect, useRef, useState } from 'react';
import { Photo } from '#components/Photo.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { CarouselControls } from '#sections/parts/CarouselControls.jsx';
import { useScrollLock } from '#lib/hooks.js';
import { comesUp, ms, onceDone, prefersReducedMotion, token } from '#lib/motion.js';
import { readPace } from '#lib/pace.js';
import './dawn-glimpse.css';

/**
 * How a photograph lies in its round, told for the large one: `from` puts the large picture exactly over the small one, seen through the same circle, and
 * `to` is where it lies, its circle gone wider than its corners.
 */
function outOfRound(round, photo, large) {
  const r = round.getBoundingClientRect();
  const l = large.getBoundingClientRect();
  const [px, py] = photo.position.split(' ').map((part) => parseFloat(part) / 100);
  const cover = Math.max(r.width / photo.width, r.height / photo.height);
  const x = (r.width - photo.width * cover) * px;
  const y = (r.height - photo.height * cover) * py;
  const s = (photo.width * cover) / l.width;
  const cx = (r.width / 2 - x) / s;
  const cy = (r.height / 2 - y) / s;
  const reach = Math.hypot(Math.max(cx, l.width - cx), Math.max(cy, l.height - cy));
  return {
    from: { transform: `translate(${r.left + x - l.left}px, ${r.top + y - l.top}px) scale(${s})`, clipPath: `circle(${r.width / 2 / s}px at ${cx}px ${cy}px)` },
    to: { transform: 'none', clipPath: `circle(${reach}px at ${cx}px ${cy}px)` },
  };
}

/**
 * One fire's photographs, large, over the page gone pale. The picture grows out of its round while the round opens to the whole of it, and goes back the same way.
 * photos, at, onAt: which are there, and which is seen;  round(): the pane it came out of;  opener: the button that has the focus again;  onGone: it lies in its round again
 * Reduced motion: it comes and goes by its light.
 */
export function DawnGlimpse({ name, close, photos, at, onAt, round, opener, onGone }) {
  const dialog = useRef(null);
  const picture = useRef(null);
  const [isLeaving, setLeaving] = useState(false);
  const photo = photos[at];
  useScrollLock(true);

  useLayoutEffect(() => {
    const el = dialog.current;
    el.showModal();
    el.focus({ preventScroll: true });
    el.getBoundingClientRect();
    el.dataset.lit = '';
    if (prefersReducedMotion()) comesUp(picture.current);
    else {
      const { from, to } = outOfRound(round(), photo, picture.current);
      const { ms: duration, css: easing } = readPace(token('--widen'));
      picture.current.animate([from, to], { duration, easing });
    }
    return () => {
      el.close();
      opener.focus({ preventScroll: true });
    };
    // Once, as it opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    if (!isLeaving) return undefined;
    delete dialog.current.dataset.lit;
    const el = picture.current;
    const still = prefersReducedMotion();
    const { from, to } = outOfRound(round(), photo, el);
    const { ms: duration, css: easing } = readPace(token('--fold'));
    return onceDone(el.animate(still ? { opacity: [1, 0] } : [to, from], { duration: still ? ms('--dur') : duration, easing, fill: 'forwards' }).finished, onGone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLeaving]);

  const goTo = async (i) => {
    if (isLeaving) return;
    await picture.current.animate({ opacity: [1, 0] }, { duration: ms('--dur-go') }).finished;
    onAt((i + photos.length) % photos.length);
    comesUp(picture.current);
  };
  const leave = () => setLeaving(true);
  const onKeyDown = (e) => {
    const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (dir && photos.length > 1) goTo(at + dir);
  };

  return (
    <dialog
      ref={dialog}
      className="dawn-glimpse"
      tabIndex={-1}
      aria-label={name}
      onKeyDown={onKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        leave();
      }}
      onClick={(e) => !e.target.closest('button, img') && leave()}
    >
      <div className="dawn-glimpse__picture" ref={picture} style={{ '--shape': photo.width / photo.height }}>
        <Photo photo={photo} sizes="90vw" eager />
      </div>
      <div className="dawn-glimpse__foot">
        <p className="t-heading">{name}</p>
        {photos.length > 1 && <CarouselControls className="dawn-glimpse__controls" labels={photos.map(({ alt }) => alt)} isOn={(i) => i === at} onStep={(dir) => goTo(at + dir)} onGo={goTo} />}
      </div>
      <button type="button" className="dawn-glimpse__close" aria-label={close} onClick={leave}><PenIcon name="close" /></button>
    </dialog>
  );
}
