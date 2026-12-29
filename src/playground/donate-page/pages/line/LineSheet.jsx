import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Photo } from '#components/Photo.jsx';
import { AnsweredLine } from '#forms/AnsweredLine.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { STACKED } from '#lib/breakpoints.js';
import { useMediaQuery } from '#lib/hooks.js';
import { rupees } from '../../given/giving.js';
import { LineAbout } from './LineAbout.jsx';
import { LineBar } from './LineBar.jsx';
import { LineButton } from './LineButton.jsx';
import { LineThanks } from './LineThanks.jsx';
import { SLIDES, THANKS } from './photos.js';
import './line-sheet.css';

const ID = 'line-sheet';
const FORM = `${ID}-form`;
const TITLE = `${ID}-title`;
const DONE = `${ID}-done`;
/** Without a line of its own on the page: the sheet says the thanks itself. */
const OWN = 'own';

/** What was chosen, in a line: "₹2,500 · Saadho Winter Seva", "₹5,100 each month · Annadanam · 1 year". */
const giftLine = ({ amount, cause, monthly, months }, words) =>
  [`${rupees(amount)}${monthly ? ` ${words.amount.monthly}` : ''}`, cause.name, monthly && words.duration.options[months]].filter(Boolean).join(' · ');

/**
 * The same offering on the site's sheet of paper: from a button further down the page, out of which it opens, and on a phone from a line, which grows
 * into it. On a wide window the line is its foot; on a phone it is its head, or if all of it is chosen already, one sentence that opens it again.
 * gifts: { own, …the lines' }: useGift of each;  words: words.form;  pause: words.prayer.pause
 * ref: { offer(which, { button, from, corner, asksOwn }) }: `which` of the gifts, what the sheet opens out of (UnfoldMotion.open), and whether it is for an
 * amount of one's own
 */
export function LineSheet({ gifts, words, pause, ref, onOpenChange }) {
  const sheet = useRef(null);
  const title = useRef(null);
  const button = useRef(null);
  const opener = useRef(null);
  const [which, setWhich] = useState(OWN);
  const [isTold, setTold] = useState(false);
  // An amount of one's own is asked for, though one of the four may be chosen
  const [asksOwn, setAsksOwn] = useState(false);
  // How many times it has been opened: what was asked the last time is not kept
  const [times, setTimes] = useState(0);
  const [isThanked, setThanked] = useState(false);
  // One turned to the monthly tab with a cause that is given once only
  const [isLeft, setLeft] = useState(false);
  const isPhone = useMediaQuery(STACKED);
  const gift = gifts[which];
  const given = useRef(null);
  if (gift.isDone) given.current = gift.summary;

  useImperativeHandle(ref, () => ({
    offer(key, { asksOwn: own = false, ...anchor }) {
      flushSync(() => {
        setWhich(key);
        setTold(key !== OWN && gifts[key].amount !== null && !own);
        setAsksOwn(own);
        setThanked(false);
        setLeft(false);
        setTimes((now) => now + 1);
      });
      opener.current = anchor.button;
      sheet.current.open(anchor);
    },
  }));

  const turn = (edit, leaving = []) => sheet.current.change(() => flushSync(edit), { leaving, steady: true });

  const onTab = (tab) =>
    turn(() => {
      setLeft(tab === 'monthly' && !gift.summary.cause.monthly);
      gift.setTab(tab);
    });

  function onOwn() {
    turn(() => setAsksOwn(true)).then(() => document.getElementById(`${ID}-own`)?.focus());
  }

  useEffect(() => {
    if (!gift.isDone || !sheet.current.dialog.open) return;
    if (which !== OWN) {
      sheet.current.close();
      return;
    }
    turn(() => {
      setThanked(true);
      sheet.current.scroll.scrollTop = 0;
    }, sheet.current.lines.filter((el) => !el.matches('.hp__close'))).then((hasTurned) => hasTurned && title.current?.focus({ preventScroll: true, focusVisible: false }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gift.isDone, which]);

  function onClosed() {
    // (the bar of a phone was out of reach while this was open, and couldn't take the keys back at once)
    if (document.activeElement === document.body) opener.current?.focus({ preventScroll: true, focusVisible: false });
    if (!gift.isDone) gift.close();
    else if (which === OWN) gift.again();
    setThanked(false);
  }

  function onSubmit(e) {
    e.preventDefault();
    if (gift.isSending || gift.isDone) return;
    gift.submit();
    // The first thing missing is how much, and that is asked at the top
    if (gift.amount === null) {
      flushSync(() => setTold(false));
      document.getElementById(`${ID}-own`)?.focus();
    }
  }

  const give = <LineButton ref={button} form={FORM} all={[words.button]} label={words.button} busy={gift.isSending} sending={words.sending} data-rise />;
  const seen = isThanked && given.current && (THANKS[given.current.cause.key] ?? SLIDES[given.current.cause.key]);
  return (
    <UnfoldSheet
      id={ID}
      labelledBy={isThanked ? DONE : TITLE}
      heading={{ id: TITLE, text: words.heading, hidden: isThanked }}
      closeLabel={words.close}
      formId={FORM}
      wide
      controllerRef={sheet}
      // (a line that grows into the sheet has nothing that goes along: its paper is the sheet's)
      travel={({ from, button: pressed }) => (from ? [] : [{ el: () => button.current, from: () => rectOf(pressed), as: 'widen' }])}
      onStateChange={(state) => onOpenChange?.(state === 'opening' || state === 'open')}
      onClosed={onClosed}
      busy={gift.isSending}
      onSubmit={onSubmit}
      footer={
        isThanked ? null : isPhone ? (
          give
        ) : (
          <div className="line-sheet__line">
            <LineBar gift={gift} words={words} onTab={onTab} onOwn={onOwn}>{give}</LineBar>
          </div>
        )
      }
    >
      {isThanked ? (
        <div className="line-sheet__thanks">
          <div className="line-sheet__photo" data-rise>
            <Photo photo={seen} eager style={{ objectPosition: seen.at }} />
          </div>
          <LineThanks id={DONE} given={given.current} words={words} onAgain={() => turn(() => { gift.again(); setThanked(false); })} titleRef={title} />
        </div>
      ) : (
        <>
          {isPhone && (isTold && gift.amount !== null ? (
            <AnsweredLine className="line-sheet__told t-statement-s" edit={words.edit} onClick={() => turn(() => setTold(false))} data-rise>
              <span className="line-sheet__gift">{giftLine(gift.summary, words)}</span>
            </AnsweredLine>
          ) : (
            <div className="line-sheet__choices" data-rise>
              <LineBar gift={gift} words={words} down onTab={onTab} />
            </div>
          ))}
          <LineAbout key={times} id={ID} words={words} gift={gift} pause={pause} asksOwn={asksOwn || (isPhone && !isTold)} isLeft={isLeft} turn={turn} />
        </>
      )}
    </UnfoldSheet>
  );
}
