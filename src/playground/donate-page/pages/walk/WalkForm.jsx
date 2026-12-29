import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { PanelResult } from '#forms/PanelResult.jsx';
import { PartsLine } from '#forms/PartsLine.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { comesUp } from '#lib/motion.js';
import { useGift } from '../../given/useGift.js';
import { giftLine } from './giftLine.js';
import { CAUSES } from './photos.js';
import { WalkAbout } from './WalkAbout.jsx';
import { WalkOffering } from './WalkOffering.jsx';
import { WalkStage } from './WalkStage.jsx';
import './walk-form.css';

const ID = 'dana-walk-form';
const FORM = `${ID}-fields`;
const TITLE = `${ID}-title`;
const DONE = `${ID}-done`;
// The longest a press waits for the photograph, in ms
const READY = 120;

/**
 * The giving, on the site's sheet of paper (forms/sheet). The photograph one was looking at leaves its frame and grows into the sheet, as the
 * paper opens round it; closed, it goes back. From a button with no photograph the paper opens out of the button, which becomes "Continue".
 * On a wide window the photograph is as tall as the sheet, beside the form; on a phone a band over it; and where a phone is too low for a
 * band, the photograph goes to its small one among what one can give to.
 *
 * ref: { offer(button, event, picture?) }: opens it with what the button of the page's words says (`gift`)
 *      picture: { photo, frame }: the photograph it grows out of
 * onActiveChange(pressed): the button it was opened from, as long as it is open; then null
 */
export function WalkForm({ words, giving, ref, onActiveChange }) {
  const gift = useGift(giving);
  const sheet = useRef(null);
  const stage = useRef(null);
  const small = useRef({});
  const body = useRef(null);
  const pill = useRef(null);
  const doneTitle = useRef(null);
  const faces = { opener: useRef(null), next: useRef(null), send: useRef(null) };
  // Whether the photograph had a place on the sheet as it closed
  const hadPlace = useRef(true);
  // What it was opened from: { label, hasArrow, pressed, cause, photo?, frame? }
  const [from, setFrom] = useState({});
  // The sheet's: closed, opening, open, closing
  const [state, setState] = useState('closed');
  // What is on the sheet: 'gift', 'details' (useGift's steps) or 'done'. It follows the giving, once what was there has gone
  const [view, setView] = useState('gift');
  const next = gift.isDone ? 'done' : gift.step;
  const isDone = view === 'done';
  // What was given, for as long as the thanks are seen
  const given = useRef(null);
  if (gift.isDone) given.current = gift.summary;

  const photos = { ...CAUSES, ...(from.photo && { [from.cause]: from.photo }) };
  // On its way back it is again the one that belongs in the frame
  const shown = state === 'closing' && from.photo ? from.photo : photos[gift.cause];
  const band = !isDone && (view === 'details' || gift.tab === 'monthly') ? 'low' : 'high';

  useImperativeHandle(ref, () => ({
    async offer(button, e, picture) {
      const pressed = e.currentTarget;
      const touch = e.nativeEvent.pointerType === 'touch';
      flushSync(() => {
        setFrom({ label: button.label, hasArrow: Boolean(pressed.querySelector('svg')), pressed, cause: button.gift.cause, ...picture });
        gift.start(button.gift);
      });
      // The photograph is ready to be drawn before it leaves its frame, or its place would be bare for a moment
      if (picture) await Promise.race([stage.current.querySelector('.is-shown img').decode().catch(() => {}), new Promise((done) => setTimeout(done, READY))]);
      sheet.current.open({ button: pressed, ...(picture && { from: picture.frame, corner: 16 }), touch });
    },
  }));

  /** Changes what is on the sheet, which glides to fit. leaving: what goes first, by light. */
  const turn = (edit, leaving = []) => sheet.current.change(() => flushSync(edit), { leaving, steady: true });

  useLayoutEffect(() => {
    if (view === next) return;
    const { current: paper } = sheet;
    if (paper.state !== 'open') {
      setView(next);
      return;
    }
    // The photograph and the sheet's own signs stay; from step to step also the title and the button
    const keepsAll = next !== 'done' && view !== 'done';
    const leaving = paper.lines.filter((el) => (keepsAll ? body.current.contains(el) || el.matches('.dana-walk-form__note') : !el.closest('.hp__ground') && !el.matches('.hp__close')));
    turn(() => {
      setView(next);
      paper.scroll.scrollTop = 0;
    }, leaving).then((hasTurned) => {
      if (!hasTurned || paper.state !== 'open') return;
      // A finger's keyboard doesn't come up unasked
      const name = next === 'details' && matchMedia('(pointer: fine)').matches && gift.details.fields.name.current;
      (name || (next === 'done' ? doneTitle.current : body.current)).focus({ preventScroll: true, ...(!name && { focusVisible: false }) });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next]);

  function onStateChange(to) {
    if (to === 'opening' || to === 'closing') standSmall();
    else delete stage.current.dataset.small;
    if (to === 'closing') hadPlace.current = isPlaced();
    setState(to);
    onActiveChange(to === 'opening' || to === 'open' ? from.pressed : null);
  }

  function onClosed() {
    // The second step on a low phone has no place for the photograph: it is in its frame again by its light
    if (from.frame && !hadPlace.current) comesUp(from.frame);
    if (gift.isDone) gift.again();
    else gift.close();
  }

  /** Whether the photograph lies on the sheet: large, or while it moves on a low phone, small. */
  const isPlaced = () => stage.current.getClientRects().length > 0;

  /** A phone too low for the band: the photograph goes to where the small one of its cause lies, and comes from there (walk-stage.css). */
  function standSmall() {
    const place = small.current[from.cause];
    if (!from.frame || isPlaced() || !place?.getClientRects().length) return;
    const at = rectOf(place);
    const paper = rectOf(stage.current.parentElement);
    Object.assign(stage.current.style, { left: `${at.x - paper.x}px`, top: `${at.y - paper.y}px`, width: `${at.w}px`, height: `${at.h}px` });
    stage.current.dataset.small = '';
  }

  const travel = ({ button, from: frame }) => [{ el: () => (frame ? isPlaced() && stage.current : pill.current), from: () => rectOf(frame ?? button), as: 'widen' }];

  function onSubmit(e) {
    e.preventDefault();
    if (gift.isSending || view !== next) return;
    if (view === 'details') gift.submit();
    else if (!gift.next()) body.current.querySelector(gift.amount === null ? '[data-amount]' : '[data-own]').focus();
  }

  return (
    <UnfoldSheet
      id={ID}
      labelledBy={isDone ? DONE : TITLE}
      heading={{ id: TITLE, text: words.heading, hidden: isDone }}
      closeLabel={words.close}
      formId={FORM}
      wide
      ground={<WalkStage ref={stage} shown={shown} band={band} isAtRest={state === 'open'} />}
      controllerRef={sheet}
      travel={travel}
      swapWords={() => (from.frame ? undefined : { from: faces.opener.current, to: faces[view === 'details' ? 'send' : 'next'].current })}
      onStateChange={onStateChange}
      onClosed={onClosed}
      busy={gift.isSending}
      onSubmit={onSubmit}
      footer={
        <div className="dana-walk-form__foot">
          {isDone ? (
            <Button variant="tint" onClick={gift.again} data-rise>{words.done.again}</Button>
          ) : (
            <>
              {gift.isFailed && <p className="dana-walk-form__failure t-meta" role="alert">{words.failure}</p>}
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
              {view === 'details' && <p className="dana-walk-form__note t-meta" data-rise>{words.note}</p>}
              <span className="dana-walk-form__steps">
                <PartsLine all={gift.steps.length} at={gift.steps.indexOf(view)} />
              </span>
            </>
          )}
        </div>
      }
    >
      <div ref={body} className="dana-walk-form__body" tabIndex={-1} role="group" aria-label={words.steps[view]}>
        {view === 'gift' && <WalkOffering id={ID} words={words} gift={gift} photos={photos} smallRef={small} turn={turn} />}
        {view === 'details' && <WalkAbout id={ID} words={words} gift={gift} turn={turn} sheet={sheet} />}
        {isDone && given.current && (
          <>
            <PanelResult id={DONE} titleRef={doneTitle} content={{ emblem: 'seva', title: words.done.title, text: given.current.monthly ? words.done.monthly : words.done.text }} />
            <p className="dana-walk-form__given t-statement-s" data-rise>{giftLine(given.current, words)}</p>
          </>
        )}
      </div>
    </UnfoldSheet>
  );
}
