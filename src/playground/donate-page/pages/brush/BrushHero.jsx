import { useId, useRef, useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Button } from '#components/Button.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Turns } from '#components/Turns.jsx';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import { rupees } from '../../given/giving.js';
import { useGift } from '../../given/useGift.js';
import { PaintStroke } from './PaintStroke.jsx';
import { PICTURES } from './pictures.js';
import './brush-hero.css';

const between = (x, from, to) => Math.min(1, Math.max(0, (x - from) / (to - from)));

/** The stroke under the page's name: full as far as the name goes, and then it runs dry. */
function underTheName(width, height, box) {
  const { right } = box.parentElement.querySelector('h1 > span').getBoundingClientRect();
  const from = right - box.getBoundingClientRect().left + 10;
  const to = Math.max(from + 60, Math.min(width * 0.985, from + Math.max(420, width * 0.46)));
  const half = height / 2 - 18;
  return {
    seed: 5,
    sets: -160,
    along: (s) => {
      const dry = between(s * width, from, to);
      return [
        height / 2 + 5 - 9 * Math.sin(s * 2.9) - 4 * dry,
        half * (1 - 0.05 * s - 0.1 * dry),
        1.16 - 0.3 * between(s * width, from - 40, from + 60) - 1.3 * dry ** 0.92,
      ];
    },
  };
}

/** The first photograph is there with the page; the others are fetched once one may be wanted. */
function Pictures({ shown, wanted }) {
  return (
    <div className="brush-hero__picture">
      {Object.entries(PICTURES).map(([key, { name, src, alt, width, height, position, narrow }]) => (key === 'all' || wanted) && (
        <img key={name} className={cx('brush-hero__photo', key === shown && 'is-shown')} src={src} alt={key === shown ? alt : ''} width={width} height={height}
          style={{ '--at': position, '--at-narrow': narrow }} fetchPriority={key === 'all' ? 'high' : 'low'} decoding="async" />
      ))}
    </div>
  );
}

/** One thing you can give to: its name, and what it is once it is chosen. */
function Cause({ id, slide, isChosen, choose }) {
  return (
    <li className="brush-hero__cause" data-chosen={isChosen || undefined}>
      <button type="button" className="brush-hero__choice t-statement-s" aria-expanded={isChosen} aria-controls={id} onClick={choose}>
        <span>{slide.title}<BrushLine /></span>
      </button>
      <div className="brush-hero__about" id={id} inert={!isChosen}>
        <div><p className="t-body-s">{slide.line}</p></div>
      </div>
    </li>
  );
}

/** A few sums on one line, so that one sees at once what is asked here. */
function Amounts({ gift, label }) {
  return (
    <span className="brush-hero__amounts" role="group" aria-label={label}>
      {gift.amounts.map((amount) => (
        <button key={amount} type="button" className="brush-hero__amount t-statement-s" aria-pressed={gift.picked === amount} onClick={() => gift.pick(gift.picked === amount ? null : amount)}>
          <span>{rupees(amount)}<BrushLine /></span>
        </button>
      ))}
    </span>
  );
}

/**
 * The first screen: a photograph, the page's name on a stroke of clay at its foot, and under it what one does here: one button, a few sums, the
 * line about the tax. What one can give to stands apart, smaller. A cause that is chosen brings its photograph, its line and its own button;
 * pressed again it goes. Beside a photograph of a child no sum is seen: there it is "Know More".
 */
export function BrushHero({ hero, button, giving, amountsLabel }) {
  const id = useId();
  const name = useRef(null);
  const isHydrated = useHydrated();
  const gift = useGift(giving);
  const [chosen, setChosen] = useState(null);
  const [isWanted, setWanted] = useState(false);
  const [ground, setGround] = useState('wet');
  const slide = hero.slides.find(({ key }) => key === chosen);
  const buttonOf = (one) => one?.buttons.find((each) => each.gift) ?? button;
  const more = slide?.buttons.find(({ to }) => to);
  const choose = (one) => {
    const next = one.key === chosen ? null : one;
    setChosen(next?.key ?? null);
    gift.start(buttonOf(next).gift);
  };
  const follow = (front) => {
    if (front === Infinity) setGround('laid');
    else name.current.style.setProperty('--front', `${front.toFixed(1)}px`);
  };
  const { label } = buttonOf(slide);
  return (
    <section className="brush-hero" data-ground={isHydrated ? ground : undefined} onPointerEnter={() => setWanted(true)} onFocus={() => setWanted(true)} onTouchStart={() => setWanted(true)}>
      <Pictures shown={slide ? chosen : 'all'} wanted={isWanted} />
      <div className="brush-hero__name" ref={name}>
        <PaintStroke className="brush-hero__paint" draw={underTheName} watch="h1" goes={isHydrated} waits={500} takes={1900} onFront={follow} onUnable={() => setGround('bare')} />
        <div className="container">
          <h1 className="brush-hero__title t-display"><span>{hero.title}</span></h1>
        </div>
      </div>
      <div className="container brush-hero__foot">
        <div className="brush-hero__call">
          <p className="brush-hero__second t-heading-l">{hero.second}</p>
          <div className="brush-hero__give">
            <Turns is={label}>
              <Button iconAfter={<ArrowIcon />}>{label}</Button>
            </Turns>
            <Turns is={more ? 'more' : gift.tab}>
              {more ? <MoreLink label={more.label} href={more.to} /> : <Amounts gift={gift} label={amountsLabel} />}
            </Turns>
          </div>
          <p className="brush-hero__note t-meta">{hero.note}</p>
        </div>
        <ul className="brush-hero__causes" aria-label={hero.label}>
          {hero.slides.map((one) => (
            <Cause key={one.key} id={`${id}-${one.key}`} slide={one} isChosen={one.key === chosen} choose={() => choose(one)} />
          ))}
        </ul>
      </div>
    </section>
  );
}
