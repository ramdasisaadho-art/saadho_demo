import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { PICTURES } from './pictures.js';
import { useSwipe } from './useSwipe.js';
import './eyes-hero.css';

/** The other photographs are fetched once the first is there, or after this long. */
const REST_AFTER_MS = 2500;

/**
 * The first screen: a photograph for each thing one can give to, its words beside it, and the names of all along the foot, as one choice.
 * Over the photograph lies what closes the eyes: the sun's warmth and the two lids (eyes-hero.css), moved by the scroll alone.
 * hero: words.hero;  name: the page's own, read out;  cause: the key of the one on show, onCause(key) asks for another
 */
export function EyesHero({ hero: { slides, label, note }, name, cause, onCause }) {
  const id = useId();
  const [hasRest, setRest] = useState(false);
  useEffect(() => {
    const wait = setTimeout(() => setRest(true), REST_AFTER_MS);
    return () => clearTimeout(wait);
  }, []);

  const at = Math.max(0, slides.findIndex(({ key }) => key === cause));
  const shown = slides[at].key;
  const swipe = useSwipe((step) => slides[at + step] && onCause(slides[at + step].key));

  return (
    <section className="eyes-hero" aria-labelledby={`${id}-name`} {...swipe}>
      <h1 className="visually-hidden" id={`${id}-name`}>{name}</h1>
      {slides.map(({ key }, i) => (i === 0 || hasRest || key === shown) && <Picture key={key} {...PICTURES[key]} isOn={key === shown} isFirst={i === 0} onThere={() => setRest(true)} />)}
      <div className="eyes-hero__shade" aria-hidden="true" />
      <div className="eyes-hero__sun" aria-hidden="true" />
      <div className="eyes-hero__lid eyes-hero__lid--upper" aria-hidden="true" />
      <div className="eyes-hero__lid eyes-hero__lid--lower" aria-hidden="true" />

      <div className="eyes-hero__words">
        <div className="container eyes-hero__in">
          <div className="eyes-hero__causes">
            {slides.map((slide) => <Cause key={slide.key} id={`${id}-${slide.key}`} {...slide} note={note} isOn={slide.key === shown} />)}
          </div>
          <Names id={id} slides={slides} label={label} at={at} onCause={onCause} />
        </div>
      </div>
    </section>
  );
}

/** A photograph, and over it the same as one sees it through eyes that are closing. */
function Picture({ photo, soft, wide, at, zoom, from, narrow, isOn, isFirst, onThere }) {
  return (
    <div className="eyes-picture" data-on={isOn || undefined} style={{ '--wide': wide, '--at': at, '--zoom': zoom, '--from': from, '--at-narrow': narrow }} aria-hidden={!isOn || undefined}>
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
        <img className="eyes-picture__img eyes-picture__img--soft" src={soft} alt="" />
      </div>
    </div>
  );
}

/** What a title says after its comma is its second voice: a step smaller, in gold. */
const voices = (title) => title.match(/^(.*?,)\s+(.*)$/)?.slice(1) ?? [title];

function Cause({ id, title, line, buttons, note, isOn }) {
  const [name, second] = voices(title);
  return (
    <div className="eyes-cause" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab`} data-on={isOn || undefined} inert={!isOn}>
      <h2 className="eyes-cause__title t-display">
        {name.split(' ').map((word, i) => (
          <span key={i}>
            {i > 0 && ' '}
            <span className="eyes-cause__word" style={{ '--i': i }}>{word}</span>
          </span>
        ))}
        {second && <> <span className="eyes-cause__second t-title">{second}</span></>}
      </h2>
      <p className="eyes-cause__line t-body-l">{line}</p>
      <div className="eyes-cause__calls">
        {buttons.map((button) =>
          button.gift ? (
            <Button key={button.label} iconAfter={<ArrowIcon />}>{button.label}</Button>
          ) : (
            <Button key={button.label} variant="text" href={button.to}>{button.label}</Button>
          ),
        )}
      </div>
      <p className="eyes-cause__note t-meta">{note}</p>
    </div>
  );
}

/** The names of all, on the hairline at the foot: one stop for the keyboard, and the arrow keys go from one to the next. On a phone the row is swiped. */
function Names({ id, slides, label, at, onCause }) {
  const row = useRef(null);
  const tabs = useRef([]);

  // Where the row is wider than its place, the one chosen comes into the middle of it
  useEffect(() => {
    const tab = tabs.current[at];
    if (row.current.scrollWidth > row.current.clientWidth) row.current.scrollTo({ left: at === 0 ? 0 : tab.offsetLeft - (row.current.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
  }, [at]);

  const onKeyDown = (e) => {
    const last = slides.length - 1;
    const to = { ArrowRight: at === last ? 0 : at + 1, ArrowLeft: at === 0 ? last : at - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    onCause(slides[to].key);
    tabs.current[to].focus({ preventScroll: true });
  };

  return (
    <div className="eyes-names no-bar" role="tablist" aria-label={label} onKeyDown={onKeyDown} ref={row}>
      {slides.map(({ key, title }, i) => (
        <button
          key={key}
          ref={(el) => { tabs.current[i] = el; }}
          type="button"
          role="tab"
          className="eyes-names__name t-statement-s"
          id={`${id}-${key}-tab`}
          aria-selected={i === at}
          aria-controls={`${id}-${key}-panel`}
          tabIndex={i === at ? 0 : -1}
          style={{ '--i': i }}
          onClick={() => onCause(key)}
        >
          <span>{title}<BrushLine ink /></span>
        </button>
      ))}
    </div>
  );
}
