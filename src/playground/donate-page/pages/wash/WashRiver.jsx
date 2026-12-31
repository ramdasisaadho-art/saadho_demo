import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { day, night } from './pictures.js';
import { WashLight } from './WashLight.jsx';
import './wash-river.css';

/** The same offering, first in the hands, then on the water. The title and action come before the painting on a small screen. */
export function WashRiver({ opening = false, words, actionRef, offer }) {
  const { dana, hero, bar, form, prayer } = words;
  const button = opening ? bar.button : prayer.button;
  const [name, meaning] = form.heading.split(': ');
  const painting = opening ? day : night;
  const Heading = opening ? 'h1' : 'h2';
  const id = opening ? 'wash-morning' : 'wash-evening';
  return (
    <section className={`wash-river wash-river--${opening ? 'day' : 'night'}`} data-nav={opening ? undefined : 'dark'} aria-labelledby={id}>
      <div className="wash-river__scene">
        <Photo photo={painting} sizes="100vw" eager={opening} fetchPriority={opening ? 'high' : 'auto'} />
        <WashLight painting={painting} opening={opening} />
      </div>
      <div className="container wash-river__bank">
        <div className="wash-river__words">
          {opening && <p className="wash-river__verse t-body t-hindi" lang="sa">{dana.sanskrit}</p>}
          <Heading className={opening ? 't-display' : 't-title'} id={id}>
            {opening ? <>{name}{meaning && <><span className="visually-hidden">: </span><span className="wash-river__meaning t-title">{meaning}</span></>}</> : prayer.heading}
          </Heading>
          {opening ? (
            <Quote className="wash-river__quote" quote={dana.quote.text} name={dana.quote.name} size="m" marks sign="brush" />
          ) : (
            <>
              <Ornament name="rule-m" className="wash-river__stroke" />
              <p className="wash-river__pause t-lede">{prayer.text}</p>
            </>
          )}
          <div className="wash-river__calls">
            <Button ref={actionRef} iconAfter={<ArrowIcon />} onClick={(e) => offer(button, e)} aria-haspopup="dialog">
              {button.label}
            </Button>
            {opening && (
              <a href="#wash-give" className="wash-river__more t-meta t-strong">
                {hero.label}<PenIcon name="down" />
              </a>
            )}
          </div>
          {opening && <p className="wash-river__note t-body-s">{hero.note}</p>}
        </div>
      </div>
    </section>
  );
}
