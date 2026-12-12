import { Button } from '../../components/Button.jsx';
import { cx } from '../../lib/cx.js';
import { ArrowIcon } from '../../components/icons/BrushIcons.jsx';
import { Photo } from '../../components/Photo.jsx';
import { SatsangStrip } from '../../components/satsang/SatsangStrip.jsx';
import { hero } from './content.js';
import './hero.css';

/**
 * Full-screen photo, edge to edge. Title, one line, two actions,
 * and the next Satsang's facts resting along the bottom.
 * tone: 'dark' (a shade grounds cream words on the photo) | 'mist' (the page is in the
 *   mountains: mist rises from the photo's foot into the scene behind, ink words on it)
 */
export function Hero({ next, following, status, now, onJoin, tone = 'dark' }) {
  const dark = tone === 'dark';
  return (
    <section className={cx('hero', `hero--${tone}`)} aria-labelledby="hero-title" data-nav={dark ? 'dark' : undefined}>
      {/* The wrapper drifts with scroll (CSS); the photo inside does its slow settle on load */}
      <div className="hero__media">
        <Photo photo={hero.photo} className="hero__img" eager />
      </div>
      {dark && <div className="hero__shade" aria-hidden="true" />}

      <div className="container hero__content">
        <div className="hero__copy">
          <h1 id="hero-title">{hero.title}</h1>
          <p className="hero__lede">{hero.lede}</p>
          <div className="hero__ctas">
            <Button onClick={onJoin} iconAfter={<ArrowIcon />}>
              {status === 'upcoming' ? hero.join : hero.joinLive}
            </Button>
            <Button variant="text" href="#/ask">
              {hero.ask}
            </Button>
          </div>
        </div>

        <SatsangStrip
          className="hero__strip"
          session={next}
          following={following}
          status={status}
          now={now}
          tone={dark ? 'light' : 'dark'}
        />
      </div>
    </section>
  );
}
