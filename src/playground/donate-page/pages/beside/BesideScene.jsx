import { useState } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { coverSizes } from '#lib/coverSizes.js';
import { cx } from '#lib/cx.js';
import { Facts } from '../../given/Facts.jsx';
import './beside-scene.css';

/**
 * One photograph and its words (scenes.js says what it is given). Its button is there only where the giving is fixed on something else:
 * where it goes along by itself there is nothing to press.
 */
export function BesideScene({ photo, label, title, text, facts, quote, items, isLong, button, more, isTurned, isWide, onGift }) {
  return (
    <section className={cx('beside-scene', quote && 'beside-scene--quote', isLong && 'beside-scene--long')} data-nav={isWide ? undefined : 'dark'}>
      <div className="beside-scene__picture">
        <Photo photo={photo} sizes={coverSizes(photo, isWide ? '62vw' : '100vw', '100vh')} style={{ '--pos': photo.position, '--pos-narrow': photo.narrow, objectPosition: 'var(--frame)' }} />
      </div>
      <div className="beside-scene__words">
        {label && <p className="beside-scene__label t-label">{label}</p>}
        <h2 className="t-title">{title}</h2>
        {quote && <Quote className="beside-scene__quote" quote={quote.text} name={quote.name} size="m" marks />}
        {text && <p className="beside-scene__text t-body">{text}</p>}
        {facts && <Facts className="beside-scene__facts t-statement-s" facts={facts} whole />}
        {items && <Items items={items} />}
        {(more || !isTurned) && (
          <div className="beside-scene__ways">
            {!isTurned && (
              <Button className="beside-scene__give" size="sm" onClick={() => onGift(button)}>
                {button.label}
              </Button>
            )}
            {more && (
              <Button className="beside-scene__more" variant="text" size="sm" href={more.to} iconAfter={<ArrowIcon />}>
                {more.label}
              </Button>
            )}
          </div>
        )}
      </div>
      <div className="beside-scene__dusk" aria-hidden="true" />
    </section>
  );
}

/** Several things in one place: their names in a row, and what the one pressed is about. The place is as tall as the longest of them. */
function Items({ items }) {
  const [at, setAt] = useState(0);
  return (
    <div className="beside-items">
      <div className="beside-items__names">
        {items.map(({ title }, i) => (
          <button key={title} type="button" className="beside-items__name t-statement-s" aria-pressed={i === at} onClick={() => setAt(i)}>
            {title}
          </button>
        ))}
      </div>
      <div className="beside-items__all" aria-live="polite">
        {items.map(({ title, text }, i) => (
          <p key={title} className={cx('beside-items__text t-body', i === at && 'is-on')} aria-hidden={i !== at || undefined}>
            {text}
          </p>
        ))}
      </div>
    </div>
  );
}
