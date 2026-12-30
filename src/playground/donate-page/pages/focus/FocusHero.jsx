import { useLayoutEffect, useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { ms, token } from '#lib/motion.js';
import { rupees } from '../../given/giving.js';
import { useGift } from '../../given/useGift.js';
import { FocusChoice } from './FocusChoice.jsx';
import './focus-hero.css';

// What stands under the title before one has chosen anything
const FIRST = 'first';

/**
 * The first screen's words, on the photograph's soft side, in one group: the page's name, which stays, its second voice, a line of amounts, the one button, and
 * the quiet line that belongs to it. So one sees at once that here one gives. The names of what one can give to are second, at the foot, where a page of the
 * site has its facts: press one, and its line and its own button come in the place of the first; press it again, and they go.
 * hero: words.hero;  offer: the button that belongs to none of them (words.bar.button);  amountLabel: what the amounts are, read out only;  giving: what there is to give
 */
export function FocusHero({ hero, offer, amountLabel, giving }) {
  const { title, second, slides, note, label } = hero;
  const gift = useGift(giving);
  const [key, setKey] = useState(FIRST);
  const chosen = slides.some((slide) => slide.key === key) ? key : FIRST;
  const places = [{ key: FIRST, second, buttons: [offer] }, ...slides];
  const amountsOf = ({ buttons }) => giving.amounts[buttons[0].gift.monthly ? 'monthly' : 'once'];

  // On a phone all of it stands on the foot, so the page's name makes room for a longer text: it glides there
  const head = useRef(null);
  const stood = useRef(null);
  function choose(asked) {
    const next = asked === chosen ? FIRST : asked;
    stood.current = head.current.getBoundingClientRect().top;
    setKey(next);
    gift.start(places.find((one) => one.key === next).buttons[0].gift);
  }
  useLayoutEffect(() => {
    if (stood.current === null) return;
    const by = (stood.current - head.current.getBoundingClientRect().top) * token('--motion');
    if (Math.abs(by) > 0.5) head.current.animate({ translate: [`0 ${by}px`, '0 0'] }, { duration: ms('--dur-unfold'), easing: token('--ease-unfold') });
  }, [key]);

  return (
    <section className="focus-hero" aria-labelledby="focus-hero-title">
      <div className="container focus-hero__in">
        <div className="focus-hero__words">
          <h1 className="focus-hero__title t-display" id="focus-hero-title" ref={head}>{title}</h1>
          <div className="focus-hero__place">
            {places.map((one) => (
              <div key={one.key} id={`focus-${one.key}`} className="focus-hero__one" data-on={one.key === chosen || undefined} inert={one.key !== chosen}>
                {one.second && <p className="focus-hero__second t-statement-m">{one.second}</p>}
                {/* (the ashram has two texts to choose from: this one asks) */}
                {one.line && <p className="focus-hero__line t-lede">{one.lineOr ?? one.line}</p>}
                <div className="focus-hero__amounts" role="group" aria-label={amountLabel}>
                  {amountsOf(one).map((amount) => (
                    <FocusChoice key={amount} type="t-highlight" isOn={gift.picked === amount} aria-pressed={gift.picked === amount} onClick={() => gift.pick(amount)}>{rupees(amount)}</FocusChoice>
                  ))}
                </div>
                <div className="focus-hero__calls">
                  {one.buttons.map(({ label: says, to }) =>
                    to ? (
                      <Button key={says} variant="text" href={to}>{says}</Button>
                    ) : (
                      <Button key={says} iconAfter={<ArrowIcon />}>{says}</Button>
                    ),
                  )}
                </div>
                <p className="focus-hero__note t-meta">{note}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="focus-hero__names no-bar" role="group" aria-label={label}>
          {slides.map((slide) => (
            <FocusChoice key={slide.key} isOn={slide.key === chosen} aria-expanded={slide.key === chosen} aria-controls={`focus-${slide.key}`} onClick={() => choose(slide.key)}>{slide.title}</FocusChoice>
          ))}
        </div>
      </div>
    </section>
  );
}
