import { cx } from '#lib/cx.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Facts } from '../../given/Facts.jsx';
import { StreamCauses } from './StreamCauses.jsx';
import { PICTURES } from './pictures.js';
import './stream-first.css';

/** "Donate to Saadho": the word one sees, and the rest. */
const parted = (title) => [title.slice(0, title.indexOf(' ')), title.slice(title.indexOf(' ') + 1)];

/**
 * The first screen, as the site's other pages open: one photograph from edge to edge, the title large at the height of a face, and under it what the
 * offering is, one button and the note on the receipt. At the foot, on the fine line where other pages have their facts, stands what one can give to.
 * give: the button while nothing is chosen;  chosen: the key of a slide, or null;  onChoose(key)
 * What the scroll moves says so: data-moves="picture" | "goes" (useFlows.js)
 */
export function StreamFirst({ hero, give, chosen, onChoose }) {
  const [name, rest] = parted(hero.title);
  const now = chosen ?? 'given';
  return (
    <section className="stream-first" aria-labelledby="stream-title" data-nav="dark">
      <div className="stream-first__pictures" data-moves="picture">
        {Object.entries(PICTURES)
          .filter(([key]) => key === 'given' || hero.slides.some((slide) => slide.key === key))
          .map(([key, picture]) => (
            <Picture key={key} {...picture} on={key === now} first={key === 'given'} />
          ))}
      </div>
      <div className="stream-first__shade" data-moves="goes" aria-hidden="true" />
      <div className="stream-first__words" data-moves="goes">
        <div className="container stream-first__in">
          <h1 className="stream-first__title" id="stream-title">
            <span className="stream-first__name t-display">{name}</span> <span className="stream-first__rest t-title">{rest}</span>
          </h1>
          <div className="stream-first__foot">
            {/* All of them lie in one place: in a wide window nothing moves as one is chosen */}
            <div className="stream-first__says" id="stream-says" aria-live="polite">
              <Say on={!chosen} buttons={[give]}>
                <p className="t-statement-m">{hero.second}</p>
              </Say>
              {hero.slides.map(({ key, line, last, facts, buttons }) => (
                <Say key={key} on={key === chosen} buttons={buttons}>
                  <p className="t-lede">{line}</p>
                  {last && <p className="stream-first__last t-statement-s">{last}</p>}
                  {facts && <Facts facts={facts} whole className="stream-first__facts t-body-s" />}
                </Say>
              ))}
            </div>
            <p className="stream-first__note t-body-s">{hero.note}</p>
          </div>
          <StreamCauses className="stream-first__causes" label={hero.label} slides={hero.slides} chosen={chosen} onChoose={onChoose} />
        </div>
      </div>
    </section>
  );
}

/** One of the photographs that fill the first screen, framed for a wide window and for a tall one (pictures.js). */
function Picture({ photo, upright, wide, tall, on, first }) {
  const at = { '--wide': wide.at, '--wide-near': wide.near, '--wide-from': wide.from, '--wide-pours': wide.pours, '--tall': tall.at, '--tall-top': tall.top, '--tall-high': tall.high, '--tall-pours': tall.pours };
  return (
    <picture className={cx('stream-first__picture', on && 'is-on')} style={at} aria-hidden={!on}>
      {upright && <source media="(max-width: 860px)" srcSet={upright.src} width={upright.width} height={upright.height} />}
      <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} fetchPriority={first ? 'high' : 'low'} decoding="async" />
    </picture>
  );
}

/** A few words over their button, and one more that leads away where there is one. */
function Say({ on, buttons: [give, more], children }) {
  return (
    <div className={cx('stream-first__say', on && 'is-on')} inert={!on}>
      <div className="stream-first__said">
        {children}
        <div className="stream-first__calls">
          <Button iconAfter={<ArrowIcon />}>{give.label}</Button>
          {more && (
            <Button variant="text" size="sm" href={more.to}>
              {more.label}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
