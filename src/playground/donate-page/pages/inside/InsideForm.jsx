import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { rupees } from '../../given/giving.js';
import { useGift } from '../../given/useGift.js';
import { WarmAbout } from '../warm/WarmAbout.jsx';
import { WarmOffering } from '../warm/WarmOffering.jsx';
import { InsideScene } from './scene/InsideScene.jsx';
import { loadScene } from './scene/createScene.js';
import './inside-form.css';

const ID = 'inside-form';
const FORM = `${ID}-fields`;
const TITLE = `${ID}-title`;
const DONE = `${ID}-done`;

/**
 * The giving, all on one sheet, which unfolds from what was pressed. Over it stands who is in the gift (scene/InsideScene.jsx); under that what for, how much, and
 * who gives, plain and still.
 * ref: { offer(button, event, { isIn }) }: opens it with what the button of the page's words says (`gift`);  isIn: those who are in it are seen where it was pressed
 */
export function InsideForm({ words, giving, ref, onOpenChange }) {
  const gift = useGift(giving);
  const sheet = useRef(null);
  const pill = useRef(null);
  const thanks = useRef(null);
  const faces = { opener: useRef(null), send: useRef(null) };
  const [from, setFrom] = useState({});
  // How often it was opened: each time one goes in anew;  isIn: one had gone in before it was pressed
  const [opened, setOpened] = useState(0);
  const [isIn, setIn] = useState(false);
  // It follows the giving, once the form has gone from the sheet
  const [isDone, setDone] = useState(false);
  const given = useRef(null);
  if (gift.isDone) given.current = gift.summary;

  useImperativeHandle(ref, () => ({
    offer(button, e, { isIn: hasGoneIn = false } = {}) {
      loadScene(button.gift.cause);
      flushSync(() => {
        setFrom({ label: button.label, hasArrow: Boolean(e.currentTarget.querySelector('svg.icon-arrow')) });
        gift.start(button.gift);
        setIn(hasGoneIn);
        setOpened((n) => n + 1);
      });
      sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent?.pointerType === 'touch' || matchMedia('(pointer: coarse)').matches });
    },
  }));

  const turn = (edit, leaving = []) => sheet.current.change(() => flushSync(edit), { leaving, steady: true });

  useLayoutEffect(() => {
    if (gift.isDone === isDone) return;
    const { current: paper } = sheet;
    if (paper.state !== 'open') {
      setDone(gift.isDone);
      return;
    }
    turn(() => {
      setDone(gift.isDone);
      paper.scroll.scrollTop = 0;
      if (gift.isDone) return;
      setIn(false);
      setOpened((n) => n + 1);
    }, paper.lines.filter((el) => !el.matches('.hp__close'))).then((hasTurned) => {
      if (hasTurned && gift.isDone && paper.state === 'open') thanks.current?.focus({ preventScroll: true, focusVisible: false });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gift.isDone]);

  function onClosed() {
    if (gift.isDone) gift.again();
    else gift.close();
    setDone(false);
  }

  function onSubmit(e) {
    e.preventDefault();
    if (gift.isSending || isDone) return;
    const hasAmount = gift.amount !== null && gift.amount > 0;
    gift.submit();
    if (!hasAmount) document.getElementById(`${ID}-own`).focus();
  }

  return (
    <UnfoldSheet
      id={ID}
      labelledBy={isDone ? DONE : TITLE}
      heading={{ id: TITLE, text: words.heading, hidden: isDone }}
      closeLabel={words.close}
      formId={FORM}
      wide
      ground={<InsideScene cause={isDone ? given.current.cause.key : gift.cause} text={gift.amount ? rupees(gift.amount) : ''} opened={opened} isIn={isIn} isGiven={isDone} />}
      controllerRef={sheet}
      travel={({ button }) => (isDone ? [] : [{ el: () => pill.current, from: () => rectOf(button), as: 'widen' }])}
      swapWords={() => (isDone ? undefined : { from: faces.opener.current, to: faces.send.current })}
      onStateChange={(state) => onOpenChange(state === 'opening' || state === 'open')}
      onClosed={onClosed}
      busy={gift.isSending}
      onSubmit={onSubmit}
      footer={!isDone && (
        <div className="inside-form__foot">
          {gift.isFailed && <p className="inside-form__failure t-meta" role="alert">{words.failure}</p>}
          <PanelAction
            ref={pill}
            type="submit"
            form={FORM}
            face="send"
            busy={gift.isSending}
            sending={words.sending}
            faces={{
              opener: { label: from.label, icon: from.hasArrow && <ArrowIcon />, ref: faces.opener },
              send: { label: words.button, icon: <ArrowIcon />, ref: faces.send },
            }}
            data-rise
          />
        </div>
      )}
    >
      {!isDone && (
        <div className="inside-form__fields">
          <WarmOffering id={ID} words={words} gift={gift} turn={turn} />
          <div className="inside-form__about">
            <WarmAbout id={ID} words={words} gift={gift} turn={turn} />
            <p className="inside-form__note t-meta" data-rise>{words.note}</p>
          </div>
        </div>
      )}
      {isDone && given.current && (
        <div className="inside-form__thanks">
          <h2 className="inside-form__title t-title-s" id={DONE} ref={thanks} tabIndex={-1}>{words.done.title}</h2>
          <p className="inside-form__text t-body">{given.current.monthly ? words.done.monthly : words.done.text}</p>
          <p className="inside-form__cause t-statement-s">{rupees(given.current.amount)} · {given.current.cause.name}</p>
          <Button className="inside-form__again" variant="text" onClick={gift.again}>{words.done.again}</Button>
        </div>
      )}
    </UnfoldSheet>
  );
}
