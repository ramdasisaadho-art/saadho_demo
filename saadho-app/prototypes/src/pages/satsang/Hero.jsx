import { Button } from '../../components/Button.jsx';
import { ArrowIcon } from '../../components/icons/BrushIcons.jsx';
import { Photo } from '../../components/Photo.jsx';
import { SatsangStrip } from '../../components/satsang/SatsangStrip.jsx';
import { PHOTOS } from '../../assets.js';
import { hero } from './content.js';
import './hero.css';

/**
 * Full-screen photo, edge to edge. Title, one line, two actions,
 * and the next Satsang's facts resting along the bottom.
 */
export function Hero({ next, following, status, now, onJoin }) {
  return (
    <section className="hero" aria-labelledby="hero-title" data-nav="dark">
      {/* The wrapper drifts with scroll (CSS); the photo inside does its slow settle on load */}
      <div className="hero__media">
        <Photo photo={PHOTOS.satsangHero} className="hero__img" eager />
      </div>
      <div className="hero__shade" aria-hidden="true" />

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

        <SatsangStrip className="hero__strip" session={next} following={following} status={status} now={now} />
      </div>
    </section>
  );
}
