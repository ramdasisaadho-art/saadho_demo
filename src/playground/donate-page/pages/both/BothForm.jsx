import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Tabs } from '#components/Tabs.jsx';
import { AnsweredLine } from '#forms/AnsweredLine.jsx';
import { FieldChevron, InkField } from '#forms/fields/InkField.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { useGift } from '../../given/useGift.js';
import { BothAbout } from './BothAbout.jsx';
import { BothFigure } from './BothFigure.jsx';
import { BothPick } from './BothPick.jsx';
import { giftLine } from './giftLine.js';
import { TWO } from './photos.js';
import './both-form.css';

const ID = 'both-form';
const FORM = `${ID}-fields`;
const TITLE = `${ID}-title`;
const DONE = `${ID}-done`;

/**
 * The giving, on the site's sheet of paper: out of the button that was pressed come what for and how much, then who one is, then the thanks, with the
 * page's first photograph again, both of them. From step to step the sheet stays and glides to fit; its button changes its word.
 * ref: { offer(button, event) }: opens it with what the button of the page's words says (`gift`);  onOpenChange(isOpen)
 */
export function BothForm({ words, giving, ref, onOpenChange }) {
  const gift = useGift(giving);
  const sheet = useRef(null);
  const body = useRef(null);
  const pill = useRef(null);
  const thanks = useRef(null);
  const faces = { opener: useRef(null), next: useRef(null), send: useRef(null) };
  const [from, setFrom] = useState({});
  // What is on the sheet: useGift's step or 'done'. It follows the giving, once what was there has gone
  const [view, setView] = useState('gift');
  // One turned to the monthly tab with a cause that is given once only
  const [isLeft, setLeft] = useState(false);
  const next = gift.isDone ? 'done' : gift.step;
  const isDone = view === 'done';
  const given = useRef(null);
  if (gift.isDone) given.current = gift.summary;

  useImperativeHandle(ref, () => ({
    offer(button, e) {
      flushSync(() => {
        setFrom({ label: button.label, hasArrow: Boolean(e.currentTarget.querySelector('svg.icon-arrow')) });
        setLeft(false);
        gift.start(button.gift);
      });
      sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent?.pointerType === 'touch' || matchMedia('(pointer: coarse)').matches });
    },
  }));

  const turn = (edit, leaving = []) => sheet.current.change(() => flushSync(edit), { leaving, steady: true });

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
    }, leaving).then((hasTurned) => {
      if (!hasTurned || paper.state !== 'open') return;
      // A finger's keyboard doesn't come up unasked
      const name = next === 'details' && matchMedia('(pointer: fine)').matches && gift.details.fields.name.current;
      (name || (next === 'done' ? thanks.current : body.current)).focus({ preventScroll: true, ...(!name && { focusVisible: false }) });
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
    else if (!gift.next()) document.getElementById(`${ID}-amount`).focus();
  }

  return (
    <UnfoldSheet
      id={ID}
      labelledBy={isDone ? DONE : TITLE}
      heading={{ id: TITLE, text: words.heading, hidden: isDone }}
      closeLabel={words.close}
      formId={FORM}
      wide
      ground={<div className="both-form__two" data-on={isDone || undefined}><Photo photo={isDone ? TWO : { ...TWO, alt: '' }} sizes="(min-width: 861px) 520px, 100vw" /></div>}
      controllerRef={sheet}
      travel={({ button }) => [{ el: () => pill.current, from: () => rectOf(button), as: 'widen' }]}
      swapWords={() => ({ from: faces.opener.current, to: faces[view === 'details' ? 'send' : 'next'].current })}
      onStateChange={(state) => onOpenChange(state === 'opening' || state === 'open')}
      onClosed={onClosed}
      busy={gift.isSending}
      onSubmit={onSubmit}
      footer={
        isDone ? (
          <div className="both-form__again">
            <Button variant="text" onClick={gift.again} data-rise>{words.done.again}</Button>
          </div>
        ) : (
          <div className="both-form__foot">
            {gift.isFailed && <p className="both-form__failure t-meta" role="alert">{words.failure}</p>}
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
        )
      }
    >
      <div ref={body} className="both-form__body" tabIndex={-1} role="group" aria-label={isDone ? undefined : words.steps[view]}>
        {view === 'gift' && (
          <div data-rise>
            <Tabs
              className="both-form__tabs"
              label={words.amount.label}
              items={gift.tabs.map((id) => ({ id, label: words.tabs[id] }))}
              value={gift.tab}
              onChange={(tab) => turn(() => {
                setLeft(tab === 'monthly' && !gift.summary.cause.monthly);
                gift.setTab(tab);
              })}
            >
              <div className="both-form__gift">
                <InkField id={`${ID}-cause`} name="cause" label={words.cause.label} messages={{}}>
                  <select id={`${ID}-cause`} value={gift.cause} onChange={(e) => { setLeft(false); gift.setCause(e.target.value); }}>
                    {gift.causes.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
                  </select>
                  <FieldChevron />
                </InkField>
                {isLeft && <p className="both-form__note t-meta" role="status">{words.cause.onceOnly}</p>}
                <BothFigure id={ID} words={words} gift={gift} />
                {gift.tab === 'monthly' && (
                  <div className="both-form__length" data-rise>
                    <p className="both-form__asks t-meta t-strong">{words.duration.label}</p>
                    <BothPick label={words.duration.label} items={giving.durations.map((months) => ({ key: months, name: words.duration.options[months] }))} chosen={gift.months} onChoose={gift.setMonths} />
                    <p className="both-form__note t-meta">{words.amount.monthlyNote}</p>
                  </div>
                )}
              </div>
            </Tabs>
          </div>
        )}
        {view === 'details' && (
          <>
            <AnsweredLine className="both-form__told t-statement-s" edit={words.edit} onClick={() => gift.goTo('gift')} data-rise>
              <span className="both-form__given">{giftLine(gift.summary, words)}</span>
            </AnsweredLine>
            <BothAbout id={ID} words={words} gift={gift} turn={turn} />
            <p className="both-form__note both-form__note--last t-meta" data-rise>{words.note}</p>
          </>
        )}
        {isDone && given.current && (
          <div className="both-form__thanks">
            <h2 className="both-form__title t-title-s" id={DONE} ref={thanks} tabIndex={-1} data-rise>{words.done.title}</h2>
            <p className="both-form__text t-body" data-rise>{given.current.monthly ? words.done.monthly : words.done.text}</p>
            {/* What it was given to, and not how much: two faces are seen with it */}
            <p className="both-form__cause t-statement-s" data-rise>{given.current.cause.name}</p>
          </div>
        )}
      </div>
    </UnfoldSheet>
  );
}
