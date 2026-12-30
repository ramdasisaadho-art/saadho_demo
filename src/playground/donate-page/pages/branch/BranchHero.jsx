import { useId, useRef, useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Button } from '#components/Button.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { cx } from '#lib/cx.js';
import { BranchPainting } from './BranchPainting.jsx';
import { FallenLeaf } from './FallenLeaf.jsx';
import { PHOTOS } from './pictures.js';
import './branch-hero.css';

/**
 * The first screen: the page's name and one button on bare paper under the branch, and beside them a photograph of a gift going from hand to hand, which the
 * branch reaches into. At the foot the names of what one can give to: one that is chosen has its photograph, its line and its own button, and the branch lets a
 * leaf fall to it. Chosen again, it is let go.
 *
 * words: words.hero;  offer: the button that belongs to no single cause (words.bar.button)
 */
export function BranchHero({ words, offer }) {
  const { slides } = words;
  const id = useId();
  const [chosen, setChosen] = useState(null);
  // A photograph is fetched as it is first asked for, or as one comes near its name
  const [asked, setAsked] = useState(['all']);
  const lay = useRef(null);
  const ask = (key) => setAsked((all) => (all.includes(key) ? all : [...all, key]));
  const shown = chosen ?? 'all';

  function choose(key) {
    ask(key);
    setChosen((now) => (now === key ? null : key));
  }

  return (
    <section className="branch-hero" aria-labelledby={`${id}-title`}>
      <div className="container branch-hero__in">
        <header className="branch-hero__head">
          <h1 className="branch-hero__title t-display" id={`${id}-title`}>{words.title}</h1>
          <p className="branch-hero__second t-statement-m">{words.second}</p>
        </header>

        <div className="branch-hero__photos">
          {asked.map((key) => {
            const { photo, position, closer, from } = PHOTOS[key];
            return (
              <img
                key={key}
                className="branch-hero__photo"
                data-shown={key === shown || undefined}
                src={photo.src}
                width={photo.width}
                height={photo.height}
                alt={key === shown ? photo.alt : ''}
                style={{ objectPosition: position, '--closer': closer, transformOrigin: from }}
                fetchPriority={key === 'all' ? 'high' : undefined}
                decoding="async"
              />
            );
          })}
        </div>

        <BranchPainting season="gold" className="branch-hero__branch" />

        <ul className="branch-hero__causes" aria-label={words.label}>
          {slides.map(({ key, title }) => (
            <li key={key}>
              <button
                type="button"
                className="branch-hero__cause t-statement-s"
                aria-pressed={key === chosen}
                aria-controls={`${id}-said`}
                onPointerEnter={() => ask(key)}
                onFocus={() => ask(key)}
                onClick={() => choose(key)}
              >
                <FallenLeaf season="gold" isHere={key === chosen} lay={lay} high={520} />
                {title}
              </button>
            </li>
          ))}
        </ul>

        {/* On a laptop all of them lie in one place, as high as the longest, so that nothing moves as another is chosen; on a phone the first stays with the
            page's name, and what is chosen says its own under the names */}
        <div className="branch-hero__said" id={`${id}-said`} aria-live="polite">
          <div className={cx('branch-hero__one branch-hero__one--all', !chosen && 'is-on')}>
            <Button iconAfter={<ArrowIcon />}>{offer.label}</Button>
            <p className="branch-hero__note t-meta">{words.note}</p>
          </div>
          {slides.map(({ key, line, buttons }) => (
            <div key={key} className={cx('branch-hero__one', key === chosen && 'is-on')}>
              <p className="branch-hero__line t-body">{line}</p>
              <div className="branch-hero__calls">
                {buttons.map(({ label, gift, to }) => (gift ? <Button key={label} iconAfter={<ArrowIcon />}>{label}</Button> : <MoreLink key={label} label={label} href={to} />))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
