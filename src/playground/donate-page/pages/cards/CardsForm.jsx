import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { AnsweredLine } from '#forms/AnsweredLine.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { STACKED } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { useGift } from '../../given/useGift.js';
import { CardsAbout } from './CardsAbout.jsx';
import { CardsGround } from './CardsGround.jsx';
import { CardsOffering } from './CardsOffering.jsx';
import { giftLine } from './giftLine.js';
import { SLIDES } from './photos.js';
import './cards-form.css';

const ID = 'dana-cards-form';
const FORM = `${ID}-fields`;
const TITLE = `${ID}-title`;
const DONE = `${ID}-done`;

/** How far to the side the next card begins, as a share of the paper, and how far the one before it goes. */
const COMES = 0.7;
const GOES = 0.16;

/**
 * The giving, from card to card, on the site's sheet of paper (forms/sheet). A card of the first screen grows into it, and it folds back into that card; from a
 * button further down it opens out of the button. On a phone "Your offering" comes first, then from the right "About you", then the thanks. Where there is
 * room the two stand beside each other, the second pale until it is known how much.
 *
 * slides: words.hero.slides;  words: words.form;  pause: words.prayer.pause
 * ref: { offer(button, { pressed, touch }, slide) }: what the pressed button of the page's words says (`gift`), its element, and the slide whose card it is on,
 * if it is on one
 */
export function CardsForm({ slides, words, pause, giving, ref, onOpenChange }) {
  const gift = useGift(giving);
  const sheet = useRef(null);
  const title = useRef(null);
  const body = useRef(null);
  const pill = useRef(null);
  const twin = useRef(null);
  const doneTitle = useRef(null);
  const faces = { opener: useRef(null), next: useRef(null), send: useRef(null) };
  // What it was opened from: { label, hasArrow, slide, card, isLine }; isLine: the card's name stands on one line, as it will on the sheet
  const [from, setFrom] = useState({});
  const [isCard, setIsCard] = useState(false);
  const isPhone = useMediaQuery(STACKED);
  // What is on the sheet: 'gift', 'details' (useGift's steps) or 'done'. It follows the giving, once what was there has gone
  const [view, setView] = useState('gift');
  const next = gift.isDone ? 'done' : isPhone ? gift.step : 'gift';
  const isDone = view === 'done';
  // Beside each other, the second is lit as soon as there is an amount
  const isLit = gift.amount !== null || gift.step === 'details';
  const face = view === 'details' || (!isPhone && isLit) ? 'send' : 'next';
  // What was given, for as long as the thanks are seen
  const given = useRef(null);
  if (gift.isDone) given.current = gift.summary;

  // The card's name stays over what is given to, and another cause brings its own
  const { cause, monthly } = gift.summary;
  const named = slides.find(({ buttons: [{ gift: one }] }) => one.cause === cause.key && (one.cause !== 'general' || monthly))?.title ?? words.heading;
  const isNamed = view === 'gift' && from.isLine && named === from.slide.title;

  /** The card here lies just where the page's is. */
  const placeTwin = () => {
    if (!from.card || !twin.current) return;
    const { x, y, w, h } = rectOf(from.card);
    Object.assign(twin.current.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
  };

  useImperativeHandle(ref, () => ({
    offer(button, { pressed, touch }, slide) {
      const card = slide && pressed.closest('[data-card]');
      flushSync(() => {
        setFrom({
          label: button.label,
          hasArrow: Boolean(pressed.querySelector('svg')?.getClientRects().length),
          slide,
          card,
          isLine: card?.querySelector('[data-title]').getClientRects().length === 1,
        });
        setIsCard(Boolean(card));
        gift.start(button.gift);
      });
      sheet.current.open({ button: pressed, touch, ...(card && { from: card, corner: parseFloat(getComputedStyle(card).borderRadius) }) });
    },
  }));
  useLayoutEffect(placeTwin, [from]);

  /** Changes what is on the sheet, which glides to fit. leaving: what goes first, by light. */
  const turn = (edit, leaving = []) => sheet.current.change(() => flushSync(edit), { leaving, steady: true });

  useLayoutEffect(() => {
    if (view === next) return;
    const { current: paper } = sheet;
    if (paper.state !== 'open') {
      setView(next);
      return;
    }
    // From card to card: the one goes a little way, the next comes from the side it lies at
    const isStep = next !== 'done' && view !== 'done';
    const way = next === 'details' ? 1 : -1;
    const el = body.current;
    const slides = (frames, how) => (isStep && !prefersReducedMotion() ? el.animate({ transform: frames }, how) : null);
    const goes = slides(['none', `translateX(${-way * GOES * 100}%)`], { duration: ms('--dur-quick'), easing: token('--ease-tone'), fill: 'forwards' });
    const leaving = paper.lines.filter((line) => (isStep ? el.contains(line) || line.matches('.dana-cards-form__small, .hp__title') : !line.matches('.hp__close')));
    turn(() => {
      setView(next);
      paper.scroll.scrollTop = 0;
      goes?.cancel();
      slides([`translateX(${way * COMES * 100}%)`, 'none'], { duration: ms('--dur-unfold'), easing: token('--ease') });
    }, leaving).then((hasTurned) => {
      if (!hasTurned || paper.state !== 'open') return;
      // A finger's keyboard doesn't come up unasked
      const name = next === 'details' && matchMedia('(pointer: fine)').matches && gift.details.fields.name.current;
      (name || (next === 'done' ? doneTitle.current : title.current)).focus({ preventScroll: true, ...(!name && { focusVisible: false }) });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next]);

  function onSubmit(e) {
    e.preventDefault();
    if (gift.isSending || view !== next) return;
    if (face === 'send') gift.submit();
    else if (!gift.next()) body.current.querySelector(gift.amount === null ? '[aria-pressed]' : '[data-own]').focus();
  }

  const offering = <CardsOffering id={ID} words={words} gift={gift} turn={turn} />;
  const about = <CardsAbout id={ID} words={words} gift={gift} turn={turn} />;
  return (
    <UnfoldSheet
      id={ID}
      labelledBy={isDone ? DONE : TITLE}
      heading={{ id: TITLE, ref: title, hidden: isDone, text: <span className="t-heading-l" tabIndex={-1}>{view === 'details' ? words.steps.details : named}</span> }}
      closeLabel={words.close}
      formId={FORM}
      wide
      ground={<CardsGround ref={twin} card={from.slide} isBeside={slides.length === 4} isCard={isCard} hasName={!isNamed} hasButton={isDone} thanks={isDone && given.current && SLIDES[given.current.monthly && given.current.cause.key === 'general' ? 'monthly' : given.current.cause.key]} />}
      controllerRef={sheet}
      travel={({ button, from: card }) => [
        { el: () => pill.current, from: () => rectOf(button), as: 'widen' },
        ...(card && isNamed ? [{ el: () => title.current, from: () => rectOf(card.querySelector('[data-title]')), as: 'move' }] : []),
      ]}
      swapWords={() => ({ from: faces.opener.current, to: faces[face].current })}
      onStateChange={(to) => {
        if (to === 'closing') placeTwin();
        setIsCard(Boolean(from.card) && to === 'closing');
        onOpenChange(to === 'opening' || to === 'open');
      }}
      onClosed={() => (gift.isDone ? gift.again() : gift.close())}
      busy={gift.isSending}
      onSubmit={onSubmit}
      footer={
        !isDone && (
          <div className={cx('dana-cards-form__foot', !isPhone && 'dana-cards-form__foot--wide')}>
            {gift.isFailed && <p className="dana-cards-form__fault t-meta" role="alert">{words.failure}</p>}
            {!isPhone && <p className="dana-cards-form__note t-meta" data-rise>{words.note}</p>}
            <PanelAction
              ref={pill}
              type="submit"
              form={FORM}
              face={face}
              busy={gift.isSending}
              sending={words.sending}
              faces={{
                opener: { label: from.label, icon: from.hasArrow && <ArrowIcon />, ref: faces.opener },
                next: { label: words.continue, icon: <ArrowIcon />, ref: faces.next },
                send: { label: words.button, icon: <ArrowIcon />, ref: faces.send },
              }}
              data-rise
            />
            {isPhone && face === 'next' && <p className="dana-cards-form__small dana-cards-form__note t-meta" data-rise>{words.note}</p>}
          </div>
        )
      }
    >
      <div ref={body} className={cx('dana-cards-form__body', isDone && 'is-done')}>
        {view === 'gift' && isPhone && offering}
        {view === 'gift' && !isPhone && (
          <div className="dana-cards-form__pair">
            {offering}
            <div className={cx('dana-cards-form__second', isLit && 'is-lit')} inert={!isLit} data-rise>
              <h3 className="dana-cards-form__name t-heading">{words.steps.details}</h3>
              {about}
              <p className="dana-cards-form__pause t-statement-s">{pause}</p>
            </div>
          </div>
        )}
        {view === 'details' && (
          <>
            <AnsweredLine className="dana-cards-form__told t-statement-s" edit={words.back} onClick={gift.back} data-rise>
              <span className="dana-cards-form__gift">{gift.amount !== null && giftLine(gift.summary, words)}</span>
            </AnsweredLine>
            {about}
            <p className="dana-cards-form__pause t-statement-s" data-rise>{pause}</p>
          </>
        )}
        {isDone && given.current && (
          <div className="dana-cards-form__thanks">
            <h2 className="dana-cards-form__done t-title-s" id={DONE} ref={doneTitle} tabIndex={-1} data-rise>{words.done.title}</h2>
            <p className="dana-cards-form__text t-body" data-rise>{given.current.monthly ? words.done.monthly : words.done.text}</p>
            {/* What it was for, and not how much: people are seen with it */}
            <p className="dana-cards-form__cause t-statement-s" data-rise>{given.current.cause.name}</p>
            <Button variant="text" onClick={gift.again} data-rise>{words.done.again}</Button>
          </div>
        )}
      </div>
    </UnfoldSheet>
  );
}
