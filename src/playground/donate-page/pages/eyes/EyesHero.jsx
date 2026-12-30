import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { EyesOften } from './EyesOften.jsx';
import { PICTURES } from './pictures.js';
import { useSwipe } from './useSwipe.js';
import './eyes-hero.css';

/** The other photographs are fetched once the first is there, or after this long. */
const REST_AFTER_MS = 2500;

/**
 * The first screen says that here one gives: the page's own title on a photograph of a gift going from hand to hand, once or each month, one button, and
 * what the tax office says of it, all together. Along the foot, quieter, stand the names of what one can give to: press one, and its photograph comes, and
 * under the title, which stays, its line in the place of the choice, and its own button. Pressed again, it lets go.
 * Over the photograph lies what closes the eyes: the sun's warmth and the two lids (eyes-hero.css), moved by the scroll alone.
 * hero: words.hero;  button: the one that belongs to no single cause;  often: { once, monthly };  cause: the key of the one chosen, or null, onCause(key)
 * asks for another
 */
export function EyesHero({ hero: { title, second, slides, label, note }, button, often, cause, onCause }) {
  const id = useId();
  const [howOften, setHowOften] = useState('once');
  const [hasRest, setRest] = useState(false);
  useEffect(() => {
    const wait = setTimeout(() => setRest(true), REST_AFTER_MS);
    return () => clearTimeout(wait);
  }, []);

  const chosen = slides.findIndex(({ key }) => key === cause);
  // Before one is chosen the page opens with the first one's photograph
  const at = Math.max(0, chosen);
  const calls = useRoomLeft(chosen);
  const swipe = useSwipe((step) => slides[at + step] && onCause(slides[at + step].key));

  return (
    <section className="eyes-hero" aria-labelledby={id} {...swipe}>
      {slides.map(({ key }, i) => (i === 0 || hasRest || i === at) && <Picture key={key} {...PICTURES[key]} isOn={i === at} isFirst={i === 0} onThere={() => setRest(true)} />)}
      <div className="eyes-hero__shade" aria-hidden="true" />
      <div className="eyes-hero__sun" aria-hidden="true" />
      <div className="eyes-hero__lid eyes-hero__lid--upper" aria-hidden="true" />
      <div className="eyes-hero__lid eyes-hero__lid--lower" aria-hidden="true" />

      <div className="eyes-hero__words">
        <div className="container eyes-hero__in">
          <div className="eyes-hero__copy">
            <h1 className="eyes-hero__title" id={id}>
              <span className="t-display">
                {partsOf(title).map((word, i) => (
                  <span key={i}>
                    {i > 0 && ' '}
                    <span className="eyes-hero__word" style={{ '--i': i }}>{word}</span>
                  </span>
                ))}
              </span>{' '}
              <span className="eyes-hero__second t-title-s">{second}</span>
            </h1>
            <div className="eyes-hero__calls" aria-live="polite" ref={calls}>
              <Call button={button} note={note} isOn={chosen < 0}>
                <EyesOften label={button.label} words={often} value={howOften} onChange={setHowOften} />
              </Call>
              {slides.map(({ key, line, buttons }, i) => (
                <Call key={key} button={buttons[0]} note={note} isOn={i === chosen}>
                  <p className="eyes-call__line t-body">{line}</p>
                </Call>
              ))}
            </div>
          </div>
          <Names slides={slides} label={label} chosen={chosen} onCause={onCause} />
        </div>
      </div>
    </section>
  );
}

/**
 * All that may stand under the title has one place, as high as the longest. How much of it the one on show leaves free is written on the words'
 * column as --room, by which a phone lowers them, so that the photograph has it (eyes-hero.css).
 */
function useRoomLeft(chosen) {
  const place = useRef(null);
  useLayoutEffect(() => {
    const all = place.current;
    const measure = () => all.parentElement.style.setProperty('--room', `${all.offsetHeight - all.children[chosen + 1].offsetHeight}px`);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(all);
    return () => watch.disconnect();
  }, [chosen]);
  return place;
}

/** A title's words, a small one ("to") together with the next, so that no line ends with it. */
const partsOf = (title) => title.split(/(?<!\s\S{1,2})\s/);

/** A photograph, and over it the same as one sees it through eyes that are closing: a little soft, then only its colours. */
function Picture({ photo, soft, wide, till, at, zoom, from, narrow, isOn, isFirst, onThere }) {
  return (
    <div className="eyes-picture" data-on={isOn || undefined} style={{ '--wide': wide, '--till': till, '--at': at, '--zoom': zoom, '--from': from, '--at-narrow': narrow }} aria-hidden={!isOn || undefined}>
      <div className="eyes-picture__in" data-ends={wide < 1 || undefined}>
        <img
          // It may have come before the script did
          ref={(img) => { if (img?.complete && img.naturalWidth > 0) onThere(); }}
          className="eyes-picture__img"
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          fetchPriority={isFirst ? 'high' : 'low'}
          decoding="async"
          onLoad={onThere}
        />
        {soft.map((src) => <img key={src} className="eyes-picture__img eyes-picture__img--soft" src={src} alt="" />)}
      </div>
    </div>
  );
}

/** What stands under the title: once or each month, or a cause's line; then the button, and the note that belongs to it. */
function Call({ children, button: { label }, note, isOn }) {
  return (
    <div className="eyes-call" data-on={isOn || undefined} inert={!isOn}>
      {children}
      <Button className="eyes-call__button" iconAfter={<ArrowIcon />}>{label}</Button>
      <p className="eyes-call__note t-meta">{note}</p>
    </div>
  );
}

/** What one can give to, on the hairline at the foot. On a phone the row is swiped, and the one chosen comes into the middle of it. */
function Names({ slides, label, chosen, onCause }) {
  const row = useRef(null);
  useEffect(() => {
    const name = row.current.children[chosen];
    const room = row.current.clientWidth;
    if (name && row.current.scrollWidth > room) row.current.scrollTo({ left: name.offsetLeft - (room - name.offsetWidth) / 2, behavior: 'smooth' });
  }, [chosen]);

  return (
    <div className="eyes-hero__foot">
      <div className="eyes-names no-bar" role="group" aria-label={label} ref={row}>
        {slides.map(({ key, title }, i) => (
          <button key={key} type="button" className="eyes-names__name t-statement-s" aria-pressed={i === chosen} style={{ '--i': i }} onClick={() => onCause(i === chosen ? null : key)}>
            <span>{title}<BrushLine ink /></span>
          </button>
        ))}
      </div>
    </div>
  );
}
