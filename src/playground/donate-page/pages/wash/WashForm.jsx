import { useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { AnsweredLine } from '#forms/AnsweredLine.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rupees } from '../../given/giving.js';
import { useGift } from '../../given/useGift.js';
import { day, night } from './pictures.js';
import { WashAmount } from './WashAmount.jsx';
import { WashReceipt } from './WashReceipt.jsx';
import './wash-form.css';

const id = 'wash-form';

/** The lamp stays in the hands through both steps. Only the thanks lets it go. */
export function WashForm({ ref, form, giving, onOpen }) {
  const gift = useGift(giving);
  const sheet = useRef(null);
  const body = useRef(null);
  const { summary, isDone, isSending } = gift;
  const details = gift.step === 'details';
  const summaryLine = (summary.monthly ? form.sentence.monthly : form.sentence.once)
    .replace('{amount}', rupees(summary.amount ?? 0))
    .replace('{cause}', summary.cause.within)
    .replace('{duration}', form.duration.options[summary.months]);

  useImperativeHandle(ref, () => ({
    offer(choice, button, touch) {
      flushSync(() => gift.start(choice));
      sheet.current.open({ button, touch });
    },
  }));

  useLayoutEffect(() => {
    if (sheet.current.state !== 'open') return;
    sheet.current.scroll.scrollTop = 0;
    const first = details && !isDone && matchMedia('(pointer: fine)').matches && gift.details.fields.name.current;
    (first || body.current).focus({ preventScroll: true, focusVisible: false });
  }, [details, isDone, gift.details.fields]);

  const change = (edit) => sheet.current.change(() => flushSync(edit), { steady: true });
  function submit(e) {
    e.preventDefault();
    if (isDone || isSending) return;
    if (details) gift.submit();
    else change(() => {
      if (!gift.next()) body.current.querySelector('[inputmode="numeric"]').focus();
    });
  }

  return (
    <UnfoldSheet
      id={id} controllerRef={sheet} wide
      heading={{ id: `${id}-title`, text: isDone ? form.done.title : form.heading }}
      labelledBy={`${id}-title`} closeLabel={form.close} formId={`${id}-fields`}
      onSubmit={submit} busy={isSending} error={gift.isFailed && form.failure}
      onStateChange={(state) => onOpen(state === 'opening' || state === 'open')}
      onClosed={isDone ? gift.again : gift.close}
      ground={
        <div className="wash-form__scene" data-done={isDone} data-compact={!isDone && (details || summary.monthly)} data-stay>
          <Photo className="wash-form__day" photo={day} sizes="(max-width: 860px) 100vw, 54vw" />
          <Photo className="wash-form__night" photo={night} sizes="(max-width: 860px) 100vw, 54vw" />
        </div>
      }
      footer={
        isDone ? (
          <Button variant="tint" onClick={() => change(gift.again)} data-rise>{form.done.again}</Button>
        ) : (
          <PanelAction
            type="submit" form={`${id}-fields`} data-rise busy={isSending} sending={form.sending}
            faces={{ next: { label: form.continue, icon: <ArrowIcon /> }, give: { label: form.button, icon: <ArrowIcon /> } }}
            face={details ? 'give' : 'next'}
          />
        )
      }
    >
      <div className="wash-form__body" tabIndex={-1} ref={body} role="group" aria-label={isDone ? form.done.title : form.steps[gift.step]}>
        {isDone ? (
          <div role="status" className="wash-form__thanks" data-rise>
            <p className="t-highlight">{summaryLine}</p>
            <p className="t-body">{summary.monthly ? form.done.monthly : form.done.text}</p>
          </div>
        ) : details ? (
          <>
            <AnsweredLine edit={form.edit} onClick={() => change(gift.back)} data-rise>
              <span className="t-highlight">{summaryLine}</span>
            </AnsweredLine>
            <PersonFields id={id} content={form.person} {...gift.details} first />
            {gift.receipt.isAsked && <WashReceipt id={id} gift={gift} words={form.receipt} change={change} sheet={sheet} />}
            <p className="wash-form__note t-meta" data-rise>{form.note}</p>
          </>
        ) : (
          <WashAmount id={id} gift={gift} form={form} durations={giving.durations} change={change} />
        )}
      </div>
    </UnfoldSheet>
  );
}
