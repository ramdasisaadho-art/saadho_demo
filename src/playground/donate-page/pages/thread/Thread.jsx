import { useId, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { Turns } from '#components/Turns.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { rupees } from '../../given/giving.js';
import { useGift } from '../../given/useGift.js';
import { EMBRACE, TREE } from './pictures.js';
import { useThread } from './useThread.js';
import './thread.css';

export const theme = 'dusk';

/**
 * The top of the Donate page: a man ties the sacred thread, and the thread runs on out of the photograph. It lies under what one gives to, goes down the page,
 * and there are four knots in it, one for each thing giving does to the giver. A knot lets go as its words are asked for.
 */
export default function Thread({ words, giving }) {
  const { hero, dana, bar, form } = words;
  const offering = useGift(giving);
  const id = useId();
  const whole = useRef(null);
  // What one gives to: none of the four until somebody chooses; pressed again, it is let go
  const [cause, setCause] = useState(null);
  const choose = (slide) => {
    setCause(slide?.key ?? null);
    offering.start((slide ? slide.buttons[0] : bar.button).gift);
  };
  // The gift whose words are shown, those whose knot has been let go, and those the thread has come to
  const [gift, setGift] = useState(null);
  const [opened, setOpened] = useState([]);
  const [come, setCome] = useState([]);
  const [near, setNear] = useState(null);

  const show = (i) => {
    setGift(i);
    setOpened((was) => mark(was, i));
    setCome((was) => mark(was, i));
  };
  // The first lets go by itself as the thread has come to it, unless one was quicker
  const onCome = (i) => {
    setCome((was) => mark(was, i));
    if (i === 0 && gift === null) show(0);
  };

  const chosen = hero.slides.findIndex(({ key }) => key === cause);
  const paper = useThread({ whole, chosen: chosen + 1, opened, near, onCome });

  return (
    <div className="thread" ref={whole}>
      <section className="thread-first" aria-labelledby={`${id}-title`} data-thread="first">
        <div className="thread-first__offer">
          <h1 id={`${id}-title`}>
            <span className="thread-first__title t-display">{hero.title}</span>{' '}
            <span className="thread-first__second t-title-s" data-thread="line">{hero.second}</span>
          </h1>
          <div className="thread-amounts" role="group" aria-label={form.amount.label}>
            <Turns is={offering.tab} wide>
              <span className="thread-amounts__row">
                {offering.amounts.map((amount) => (
                  <button key={amount} type="button" className="thread-amount t-statement-s" aria-pressed={offering.picked === amount} onClick={() => offering.pick(amount)}>
                    {rupees(amount)}
                  </button>
                ))}
              </span>
            </Turns>
          </div>
          {/* One button, whose words are those of what was chosen. All stand in one place */}
          <div className="thread-calls">
            <Call isOn={cause === null}>
              <Button iconAfter={<ArrowIcon />}>{bar.button.label}</Button>
            </Call>
            {hero.slides.map(({ key, buttons: [gives] }) => (
              <Call key={key} isOn={key === cause}>
                <Button iconAfter={<ArrowIcon />}>{gives.label}</Button>
              </Call>
            ))}
          </div>
          <p className="thread-first__note t-meta">{hero.note}</p>
        </div>

        <div className="thread-first__photo" data-thread="photo">
          <Photo photo={TREE} sizes="(max-width: 860px) 100vw, 58vw" eager fetchPriority="high" />
        </div>

        <div className="thread-first__causes">
          <ul className="thread-causes" aria-label={hero.label}>
            {hero.slides.map((slide) => (
              <li key={slide.key}>
                <button type="button" className={cx('thread-cause t-highlight', slide.key === cause && 'is-on')} aria-expanded={slide.key === cause} aria-controls={`${id}-more`} onClick={() => choose(slide.key === cause ? null : slide)}>
                  <span data-thread="line">{slide.title}</span>
                  <ArrowIcon className="icon-arrow--sm" />
                </button>
              </li>
            ))}
          </ul>
          <div className="thread-calls" id={`${id}-more`}>
            {hero.slides.map(({ key, line, lineOr, buttons: [, more] }) => (
              <Call key={key} isOn={key === cause}>
                <p className="thread-call__line t-body">{lineOr ?? line}</p>
                {more && <Button variant="text" href={more.to}>{more.label}</Button>}
              </Call>
            ))}
          </div>
        </div>
      </section>

      <Section id="thread-dana" column={false} className="thread-dana">
        <div className="thread-dana__head" data-thread="head">
          <SectionHead
            id="thread-dana"
            align="center"
            mark={<p className="thread-dana__sanskrit t-hindi" lang="hi">{dana.sanskrit}</p>}
            markAbove
            eyebrow={dana.eyebrow}
            title={dana.heading}
            intro={dana.intro}
          />
        </div>
        <ul className="thread-gifts" style={{ '--gifts': dana.items.length }}>
          {dana.items.map(({ title, hindi, text }, i) => (
            <li key={title} className={cx('thread-gift', come[i] && 'has-come', gift === i && 'is-on')}>
              <button
                type="button"
                className="thread-gift__name"
                aria-expanded={gift === i}
                aria-controls={`${id}-gift-${i}`}
                onClick={() => show(i)}
                onFocus={() => setCome((was) => mark(was, i))}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setNear(i)}
                onPointerLeave={() => setNear(null)}
              >
                <span className="thread-gift__knot" data-thread="knot" />
                <span className="thread-gift__hindi t-title" lang="hi">{hindi}</span>
                <span className="thread-gift__title t-heading">
                  {title}
                  <span className="thread-gift__on"><ArrowIcon className="icon-arrow--sm" /></span>
                </span>
              </button>
              <div className="thread-gift__more" id={`${id}-gift-${i}`} inert={gift !== i}>
                <p className="t-body">{text}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="thread-dana__end">
          <div className="thread-dana__photo">
            <Photo photo={EMBRACE} sizes="(max-width: 860px) 100vw, 700px" />
          </div>
          <Quote quote={dana.quote.text} name={dana.quote.name} size="l" sign="brush" marks className="thread-dana__quote" />
        </div>
      </Section>

      <div className="thread__paper" ref={paper} aria-hidden="true" />
    </div>
  );
}

const mark = (list, i) => {
  const next = [...list];
  next[i] = true;
  return next;
};

function Call({ isOn, children }) {
  return (
    <div className={cx('thread-call', isOn && 'is-on')} inert={!isOn}>
      {children}
    </div>
  );
}
