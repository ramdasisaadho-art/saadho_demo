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
import { prefersReducedMotion } from '#lib/motion.js';
import { rupees } from '../../given/giving.js';
import { useGift } from '../../given/useGift.js';
import { WarmAbout } from './WarmAbout.jsx';
import { WarmOffering } from './WarmOffering.jsx';
import { WarmPicture } from './WarmPicture.jsx';
import './warm-form.css';

const ID = 'warm-form';
const FORM = `${ID}-fields`;
const TITLE = `${ID}-title`;
const DONE = `${ID}-done`;

/** At the thank-you: first to the one who gives, and then to all there is, the sky last. */
const TO_THE_GIVER = { ms: 2600, after: 500 };
/** …and until then, on paper. */
const WAITS = { ms: 3200, after: 700, to: 0.4 };
const TO_ALL = { ms: 4800, after: 1500, swell: true };

/** What was chosen, in a line: "₹2,500 · Saadho Winter Seva". */
const giftLine = ({ amount, cause, monthly, months }, words) =>
  [monthly ? `${rupees(amount)} ${words.amount.monthly}` : rupees(amount), cause.name, monthly && words.duration.options[months]].filter(Boolean).join(' · ');

/**
 * The giving, on the site's sheet of paper. On a phone the photograph lies across its top, and stays there in sight while one writes; on a laptop it stands
 * beside the form. It is as warm as one left it, and no amount changes it. When one has given it opens over the whole sheet, and the cold goes out of it.
 *
 * onPaper: the photograph is a wash on paper. It waits there pale, with colour only where the hands are, until one has given
 * show: the photograph's key, or (summary) => the key for what one gives to, out of `keys`;  warmth: createWarmth's, the page's;  onGiven(), if given: the offering is made
 * ref:  { offer(button, event) }: opens it with what the button of the page's words says (`gift`)
 */
export function WarmForm({ words, giving, show: showFor, keys, warmth, onPaper = false, ref, onOpenChange, onGiven }) {
  const gift = useGift(giving);
  const isStacked = useMediaQuery(STACKED);
  const sheet = useRef(null);
  const body = useRef(null);
  const pill = useRef(null);
  const thanks = useRef(null);
  const picture = useRef(null);
  const faces = { opener: useRef(null), next: useRef(null), send: useRef(null) };
  const [from, setFrom] = useState({});
  const show = typeof showFor === 'function' ? showFor(gift.summary) : showFor;
  // How often it was opened: each time the photograph waits anew
  const [opened, setOpened] = useState(0);
  // What is on the sheet: useGift's step or 'done'. It follows the giving, once what was there has gone
  const [view, setView] = useState('gift');
  const next = gift.isDone ? 'done' : gift.step;
  const isDone = view === 'done';
  const given = useRef(null);
  if (gift.isDone) given.current = gift.summary;

  useImperativeHandle(ref, () => ({
    offer(button, e) {
      flushSync(() => {
        setFrom({ label: button.label, hasArrow: Boolean(e.currentTarget.querySelector('svg.icon-arrow')) });
        gift.start(button.gift);
        setOpened((n) => n + 1);
      });
      sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent?.pointerType === 'touch' || matchMedia('(pointer: coarse)').matches });
    },
  }));

  const turn = (edit, leaving = []) => sheet.current.change(() => flushSync(edit), { leaving, steady: true });

  function allWarm() {
    const warm = warmth.of(show);
    const isStill = prefersReducedMotion();
    if (onPaper || !warm.has('first')) warm.go('first', isStill ? {} : TO_THE_GIVER);
    warm.go('back', isStill ? {} : TO_THE_GIVER);
    warm.go('whole', isStill ? {} : TO_ALL);
    picture.current?.wake();
    onGiven?.();
  }

  // On paper it waits, with colour only round the hands
  useLayoutEffect(() => {
    if (!onPaper || !opened || isDone) return;
    const warm = warmth.of(show);
    warm.cool();
    warm.go('first', prefersReducedMotion() ? { to: WAITS.to } : WAITS);
    picture.current?.wake();
  }, [onPaper, opened, isDone, show, warmth]);

  useLayoutEffect(() => {
    if (view === next) return;
    const { current: paper } = sheet;
    if (paper.state !== 'open') {
      setView(next);
      return;
    }
    // From step to step the title and the button stay
    const keeps = next !== 'done' && view !== 'done';
    const leaving = paper.lines.filter((el) => (keeps ? body.current.contains(el) : !el.matches('.hp__close')));
    turn(() => {
      setView(next);
      paper.scroll.scrollTop = 0;
      if (next === 'done') allWarm();
    }, leaving).then((hasTurned) => {
      if (!hasTurned || paper.state !== 'open') return;
      // A finger's keyboard doesn't come up unasked
      const name = next === 'details' && matchMedia('(pointer: fine)').matches && gift.details.fields.name.current;
      (name || (next === 'done' ? thanks.current : body.current))?.focus({ preventScroll: true, ...(!name && { focusVisible: false }) });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next]);

  function onClosed() {
    if (gift.isDone) gift.again();
    else gift.close();
    setView('gift');
  }

  function onSubmit(e) {
    e.preventDefault();
    if (gift.isSending || view !== next) return;
    if (view === 'details') gift.submit();
    else if (!gift.next()) document.getElementById(`${ID}-own`).focus();
  }

  return (
    <UnfoldSheet
      id={ID}
      labelledBy={isDone ? DONE : TITLE}
      heading={{ id: TITLE, text: words.heading, hidden: isDone }}
      closeLabel={words.close}
      formId={FORM}
      wide
      ground={
        <div className={cx('warm-form__picture', onPaper && 'warm-form__picture--paper')} data-place={isDone ? (isStacked ? 'whole' : 'wide') : isStacked ? 'band' : 'beside'}>
          <div className="warm-form__scene">
            <WarmPicture ref={picture} show={show} keys={keys} warmth={warmth} mist={onPaper ? 0 : 0.55} eager alt={isDone} onPaper={onPaper} />
            <div className="warm-form__shade" />
          </div>
        </div>
      }
      controllerRef={sheet}
      travel={({ button }) => (isDone ? [] : [{ el: () => pill.current, from: () => rectOf(button), as: 'widen' }])}
      swapWords={() => (isDone ? undefined : { from: faces.opener.current, to: faces[view === 'details' ? 'send' : 'next'].current })}
      onStateChange={(state) => onOpenChange(state === 'opening' || state === 'open')}
      onClosed={onClosed}
      busy={gift.isSending}
      onSubmit={onSubmit}
      footer={!isDone && (
        <div className="warm-form__foot">
          {gift.isFailed && <p className="warm-form__failure t-meta" role="alert">{words.failure}</p>}
          <PanelAction
            ref={pill}
            type="submit"
            form={FORM}
            face={view === 'details' ? 'send' : 'next'}
            busy={gift.isSending}
            sending={words.sending}
            faces={{
              opener: { label: from.label, icon: from.hasArrow && <ArrowIcon />, ref: faces.opener },
              next: { label: words.continue, icon: <ArrowIcon />, ref: faces.next },
              send: { label: words.button, icon: <ArrowIcon />, ref: faces.send },
            }}
            data-rise
          />
        </div>
      )}
    >
      <div ref={body} className="warm-form__body" tabIndex={-1} role="group" aria-label={isDone ? undefined : words.steps[view]}>
        {view === 'gift' && <WarmOffering id={ID} words={words} gift={gift} turn={turn} />}
        {view === 'details' && (
          <>
            <AnsweredLine className="warm-form__told t-statement-s" edit={words.edit} onClick={() => gift.goTo('gift')} data-rise>
              <span className="warm-form__given">{giftLine(gift.summary, words)}</span>
            </AnsweredLine>
            <WarmAbout id={ID} words={words} gift={gift} turn={turn} />
            <p className="warm-form__note t-meta" data-rise>{words.note}</p>
          </>
        )}
        {isDone && given.current && (
          <div className="warm-form__thanks">
            <h2 className="warm-form__title t-title-s" id={DONE} ref={thanks} tabIndex={-1} data-rise>{words.done.title}</h2>
            <p className="warm-form__text t-body" data-rise>{given.current.monthly ? words.done.monthly : words.done.text}</p>
            <p className="warm-form__cause t-statement-s" data-rise>{given.current.cause.name}</p>
            <Button className="warm-form__again" variant="text" onClick={gift.again} data-rise>{words.done.again}</Button>
          </div>
        )}
      </div>
    </UnfoldSheet>
  );
}
