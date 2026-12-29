import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnsweredLine } from '#forms/AnsweredLine.jsx';
import { PersonControl } from '#forms/fields/PersonControl.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { comesUp, prefersReducedMotion } from '#lib/motion.js';
import { rupees } from '../../given/giving.js';
import { GiftChoice, GiftHead, GiftLength } from './FoldGift.jsx';
import { FoldingPaper } from './FoldingPaper.jsx';
import { FoldReceipt } from './FoldReceipt.jsx';
import { FoldThanks } from './FoldThanks.jsx';
import './fold-form.css';

const ID = 'fold-form';
/** Room for the three leaves beside each other (fold-form.css asks the same). */
const LEAVES = '(min-width: 961px)';

/** Where `el` lay, seen from what it was there: their feet and their middles on one another. */
const over = (el, was) => {
  const [a, b] = [rectOf(was), rectOf(el)];
  return { ...b, x: a.x + (a.w - b.w) / 2, y: a.y + a.h - b.h };
};

/**
 * STOPGAP: the sheet says "no paper" by a class, and React then writes all of them anew, without those its script has put there (the mist over the
 * page goes with them). They are put back in the same moment. Once UnfoldSheet.jsx says it by an attribute, as `data-wide`, this is only flushSync.
 */
function flushKept(dialog, edit) {
  const kept = [...dialog.classList].filter((name) => name !== 'hp--no-paper');
  flushSync(edit);
  dialog.classList.add(...kept);
}

/**
 * The letter, opened: the site's sheet with creases on it. With room, three leaves beside each other: the gift, who gives, the receipt; and one
 * foot under all of them. On a phone two steps. Sent, a plain paper takes its place, folds and is sealed (FoldingPaper.jsx), and the thanks
 * come under it.
 * refs: where the letter's parts lie on the page (FoldLetter.jsx), which go along;  controllerRef: open({ button, from, corner })
 */
export function FoldForm({ words, giving, gift, slides, refs, controllerRef, onStateChange, onClosed }) {
  const { form, dana, prayer } = words;
  const inLeaves = useMediaQuery(LEAVES);
  const head = useRef(null);
  const choice = useRef(null);
  const send = useRef(null);
  const creases = useRef(null);
  const folding = useRef(null);
  const sealed = useRef(null);
  const thanksTitle = useRef(null);
  // 'form'; then, as the paper folds over it, 'folding'; 'laid' as the letter lies there; 'sealed'
  const [stage, setStage] = useState('form');
  const isThanks = stage !== 'form';
  // While the letter is folded there is no other paper; sealed, it comes back by light with the thanks, to be read on
  const isBare = stage === 'folding' || stage === 'laid';
  const { summary, step } = gift;
  const showsGift = inLeaves || step === 'gift';
  const showsDetails = inLeaves || step === 'details';
  const sum = gift.amount !== null && rupees(gift.amount);

  useEffect(() => {
    if (gift.isDone) fold();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gift.isDone]);

  /** What goes along with the paper: from the letter all that stands on it, from any other button only that. */
  function travel({ button, from }) {
    if (isThanks) return [];
    const pill = { el: () => send.current, from: () => rectOf(button), as: 'widen' };
    if (!from) return [pill];
    const isThere = (ref) => ref.current?.offsetParent;
    return [
      pill,
      { el: () => head.current, from: () => over(head.current, refs.head.current), as: 'move' },
      ...(isThere(refs.choice)
        ? [
          { el: () => choice.current, from: () => over(choice.current, refs.choice.current), as: 'move' },
          // (what would rise by itself on it goes with it)
          { el: () => choice.current?.querySelector('[data-rise]'), from: () => null },
        ]
        : []),
    ];
  }

  const isOpen = () => controllerRef.current.state === 'open';

  async function goTo(next) {
    const sheet = controllerRef.current;
    const changed = await sheet.change(() => {
      flushSync(() => (next === 'details' ? gift.next() : gift.back()));
      sheet.scroll.scrollTop = 0;
    }, { leaving: sheet.lines.filter((el) => !el.matches('[data-stay]') && !el.closest('.fold-form__foot')) });
    if (changed && isOpen() && matchMedia('(pointer: fine)').matches) sheet.scroll.querySelector('[data-first]')?.focus({ preventScroll: true });
  }

  function onSubmit(e) {
    e.preventDefault();
    if (gift.isSending || isThanks) return;
    if (!gift.amount) {
      gift.next();
      choice.current?.querySelector(gift.amount === null ? '[data-first]' : 'input')?.focus();
    } else if (!showsDetails) goTo('details');
    else gift.submit();
  }

  async function fold() {
    const sheet = controllerRef.current;
    if (!isOpen()) return;
    const isStill = prefersReducedMotion();
    if (!isStill) {
      const columns = inLeaves ? [...creases.current.children].map((leaf) => leaf.offsetWidth) : [sheet.seen.w];
      await folding.current.lay(sheet.seen, columns);
      if (!isOpen()) return;
    }
    await sheet.change(() => flushKept(sheet.dialog, () => setStage(isStill ? 'sealed' : 'folding')), { leaving: isStill ? sheet.lines : [] });
    if (!isOpen()) return;
    thanksTitle.current.focus({ preventScroll: true });
    if (isStill) {
      comesUp(sealed.current.parentElement);
      return;
    }
    if (!(await folding.current.fold(rectOf(sealed.current))) || !isOpen()) return;
    setStage('laid');
    await folding.current.go();
    if (isOpen()) flushKept(sheet.dialog, () => setStage('sealed'));
  }

  /** Another offering: the seal goes, and the paper unfolds to an empty letter. */
  async function again() {
    const sheet = controllerRef.current;
    const isStill = prefersReducedMotion();
    const thanks = sealed.current.parentElement;
    let from;
    await sheet.change(() => {
      from = rectOf(sealed.current);
      flushSync(() => {
        gift.again();
        setStage('form');
      });
    }, { leaving: isStill ? [thanks] : [...thanks.children].filter((el) => el !== sealed.current) });
    if (!isOpen()) return;
    sheet.scroll.querySelector('[data-first]')?.focus({ preventScroll: true });
    if (!isStill) folding.current.unfold(from, sheet.sheet, inLeaves ? [...creases.current.children].map((leaf) => leaf.offsetWidth) : [sheet.sheet.w]);
  }

  function onState(state) {
    if (state === 'closing') {
      folding.current.cancel();
      sealed.current?.parentElement.animate({ opacity: 0 }, { duration: 320, fill: 'forwards' });
    }
    onStateChange(state);
    if (state !== 'closed') return;
    if (isThanks) gift.again();
    else gift.close();
    setStage('form');
    onClosed(isThanks);
  }

  return (
    <>
      <UnfoldSheet
        id={ID}
        labelledBy={isThanks ? `${ID}-thanks` : `${ID}-title`}
        heading={{ id: `${ID}-title`, text: form.heading, hidden: true }}
        closeLabel={form.close}
        formId={`${ID}-form`}
        wide
        paper={!isBare}
        ground={
          <div className={cx('fold-form__creases', isThanks && 'is-gone', !inLeaves && 'fold-form__creases--one')} ref={creases} aria-hidden="true">
            <span />
            {inLeaves && <span />}
            {inLeaves && <span />}
          </div>
        }
        busy={gift.isSending}
        error={gift.isFailed ? form.failure : undefined}
        onSubmit={onSubmit}
        controllerRef={controllerRef}
        travel={travel}
        onStateChange={onState}
        footer={!isThanks && (
          <div className="fold-form__foot">
            {showsDetails && (
              <div className="fold-form__pause">
                <p className={inLeaves ? 't-highlight' : 't-statement-s'} data-rise>{prayer.pause}</p>
                {inLeaves && <p className="fold-form__note t-meta" data-rise>{form.note}</p>}
              </div>
            )}
            {inLeaves && (
              <p className="fold-form__sum" data-rise>
                {sum && <span className="t-heading">{sum}</span>}
                <span className="fold-form__for t-meta">{summary.cause.name}{summary.monthly && `, ${form.amount.monthly}`}</span>
              </p>
            )}
            <div className="fold-form__send">
              <PanelAction
                ref={send}
                type="submit"
                form={`${ID}-form`}
                faces={{ on: { label: form.continue }, offer: { label: form.button } }}
                face={showsDetails ? 'offer' : 'on'}
                busy={gift.isSending}
                sending={form.sending}
              />
            </div>
          </div>
        )}
      >
        {isThanks ? (
          <FoldThanks id={`${ID}-thanks`} form={form} summary={summary} stage={stage} sealedRef={sealed} titleRef={thanksTitle} onAgain={again} />
        ) : (
          <div className="fold-form">
            {showsGift && (
              <div className="fold-form__leaf">
                <GiftHead form={form} sanskrit={dana.sanskrit} gift={gift} slides={slides} ref={head} />
                <div className="fold-form__crease" aria-hidden="true" />
                <GiftChoice id={ID} form={form} gift={gift} slides={slides} isFirst={gift.amount === null || !inLeaves} ref={choice} />
                {gift.tab === 'monthly' && <GiftLength form={form} giving={giving} gift={gift} />}
              </div>
            )}
            {showsDetails && (
              <div className="fold-form__leaf">
                {!inLeaves && (
                  <>
                    <AnsweredLine className="fold-form__gift" edit={form.edit} onClick={() => goTo('gift')} data-rise>
                      <span className="fold-form__given">
                        <span className="t-highlight">{sum}</span> <span className="t-meta">{summary.cause.name}{summary.monthly && `, ${form.amount.monthly}`}</span>
                      </span>
                    </AnsweredLine>
                    <div className="fold-form__crease" aria-hidden="true" />
                  </>
                )}
                <h3 className="fold-form__about t-heading" data-rise>{form.steps.details}</h3>
                {inLeaves ? (
                  <div className="fold-form__person">
                    {gift.details.asks.map((key) => <PersonControl key={key} id={ID} field={key} content={form.person} {...gift.details} first={gift.amount !== null} />)}
                  </div>
                ) : (
                  <>
                    <PersonFields id={ID} content={form.person} {...gift.details} first />
                    {gift.receipt.isAsked && <FoldReceipt id={ID} form={form} gift={gift} controllerRef={controllerRef} />}
                    <p className="fold-form__note t-meta" data-rise>{form.note}</p>
                  </>
                )}
              </div>
            )}
            {inLeaves && (
              <div className="fold-form__leaf">
                {gift.receipt.isAsked
                  ? <FoldReceipt id={ID} form={form} gift={gift} controllerRef={controllerRef} />
                  : <p className="fold-form__wish t-highlight" data-rise>{prayer.text.slice(prayer.pause.length + 1).replace('well-being', 'well\u2011being')}</p>}
              </div>
            )}
          </div>
        )}
      </UnfoldSheet>
      <FoldingPaper ref={folding} />
    </>
  );
}
