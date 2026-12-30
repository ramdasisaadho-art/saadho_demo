import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '#components/Button.jsx';
import { Tabs } from '#components/Tabs.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { AnsweredLine } from '#forms/AnsweredLine.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { holdPage } from '#lib/holdPage.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { rupees } from '../../given/giving.js';
import { useGift } from '../../given/useGift.js';
import { WarmAbout } from '../warm/WarmAbout.jsx';
import { WarmPick } from '../warm/WarmPick.jsx';
import { HandsAmount } from './HandsAmount.jsx';
import { HandsNames } from './HandsNames.jsx';
import { HandsWorlds } from './HandsWorlds.jsx';
import { calm, glides, goes, settles } from './goes.js';
import { useKeysUp } from './useKeysUp.js';
import './hands-giving.css';

const ID = 'hands-giving';
const FORM = `${ID}-form`;
const TITLE = `${ID}-title`;

/** Whose hands give to what. */
const WORLD_OF = { winter: 'winter', annadanam: 'annadanam', ashram: 'ashram', general: 'monthly' };
/** At the thank-you there are two places more, of one photograph: her hands, where the giving ones were, and all of her. */
const THANKS = [{ place: 'near', world: 'thanks' }, { place: 'far', world: 'thanks' }];

/** How long the hands take: up to their place, from world to world, a little nearer and back, and at the thank-you to her hands, and back to see her. */
const COMES = 950;
const CHANGES = 850;
const TAKES = 720;
const THANKS_COMES = 1100;
const STEPS_BACK = 2100;

const now = (act) => {
  flushSync(act);
  return Promise.resolve();
};

/** What was chosen, in a line: "₹2,500 · Annadanam". */
const giftLine = ({ amount, cause, monthly, months }, words) =>
  [monthly ? `${rupees(amount)} ${words.amount.monthly}` : rupees(amount), cause.name, monthly && words.duration.options[months]].filter(Boolean).join(' · ');

/**
 * The giving. The hands one pressed go up and stay, over the paper one writes on (on a laptop beside it), and the button comes along and is the form's. To give to something else
 * is to see other hands at the same place. When one has given, those are hands that thank, and one steps back and sees whose.
 *
 * first: HandsFirst's ref: while it is on the screen, its hands are the ones that go;  onOpenChange(isOpen)
 * ref: { offer(button, el) }: opens it with what the button of the page's words says (`gift`), out of the element that was pressed
 */
export function HandsGiving({ words, giving, first, onOpenChange, ref }) {
  const gift = useGift(giving);
  const dialog = useRef(null);
  const layer = useRef(null);
  const worlds = useRef(null);
  const pill = useRef(null);
  const sheet = useRef(null);
  const said = useRef(null);
  const opener = useRef(null);
  // Which hands are on show, which are asked for, and what is on its way
  const hands = useRef({ at: null, to: null, way: null });
  const letGo = useRef(null);
  const [from, setFrom] = useState({ label: '' });
  const [state, setState] = useState('closed');
  const [view, setView] = useState('gift');
  // One turned to the monthly offering with a cause that is given once only, which is said
  const [isLeft, setLeft] = useState(false);
  // What was given; and who gave it, as it stands on the paper until that has gone: the giving forgets it at once (useGift)
  const given = useRef(null);
  const about = useRef(gift);
  if (gift.isDone) given.current = gift.summary;
  else about.current = gift;
  const isOpen = state !== 'closed';
  const isDone = view === 'done';
  const isMonthly = gift.tab === 'monthly';
  const places = giving.causes.map(({ key }) => ({ place: WORLD_OF[key], world: WORLD_OF[key] }));
  useKeysUp(dialog, isOpen);

  const still = () => prefersReducedMotion();
  const lasts = (time) => (still() ? ms('--dur-slow') : time);
  function sets(way) {
    hands.current.way?.stop();
    hands.current.way = way;
    return way.over;
  }

  useImperativeHandle(ref, () => ({
    async offer(button, el) {
      if (state !== 'closed') return;
      const lie = first.current?.contains(el) ? first.current.lies() : null;
      const world = WORLD_OF[button.gift.cause];
      hands.current = { at: world, to: world, way: null };
      flushSync(() => {
        setFrom({ label: button.label, hasArrow: Boolean(el.querySelector('svg.icon-arrow')) });
        setLeft(false);
        setView('gift');
        gift.start(button.gift);
        setState('opening');
      });
      opener.current = el;
      letGo.current = holdPage();
      layer.current.style.opacity = 0;
      dialog.current.showModal();
      said.current.focus({ preventScroll: true, focusVisible: false });
      onOpenChange(true);
      flies(el.getBoundingClientRect(), false);
      worlds.current.show(world, world, 0);
      await worlds.current.ready(world);
      if (!dialog.current?.open) return;
      layer.current.style.opacity = '';
      layer.current.animate({ opacity: [0, 1] }, { duration: ms('--dur'), easing: 'linear' });
      const isThere = await sets(goes(lasts(COMES), lie ? calm : settles, (t) => (lie ? worlds.current.show(lie, world, t) : worlds.current.show(world, world, 0, still() ? 1 : 1.22 - 0.22 * t))));
      if (isThere) setState('open');
    },
  }));

  /** The button that was pressed, and the form's: one goes and is the other. */
  function flies(rect, isBack) {
    const el = pill.current;
    if (still() || !el || !rect.width) return null;
    const to = el.getBoundingClientRect();
    const there = { transform: `translate(${rect.left - to.left}px, ${rect.top - to.top}px)`, width: `${rect.width}px` };
    const here = { transform: 'none', width: `${to.width}px` };
    return el.animate(isBack ? [here, there] : [there, here], { duration: isBack ? 560 : 780, easing: token('--ease-unfold'), fill: isBack ? 'forwards' : 'backwards' }).finished;
  }

  // The words of the button turn on the way
  useEffect(() => {
    if (state !== 'opening') return undefined;
    const later = setTimeout(() => setFrom((was) => ({ ...was, hasGone: true })), 260);
    return () => clearTimeout(later);
  }, [state]);

  async function close() {
    if (state === 'closing' || state === 'closed' || gift.isSending) return;
    flushSync(() => {
      setState('closing');
      setFrom((was) => ({ ...was, hasGone: false }));
    });
    const box = opener.current?.getBoundingClientRect();
    const isInSight = box && box.top > 0 && box.bottom < window.innerHeight && !isDone;
    const back = isInSight ? flies(box, true) : null;
    const lie = !isDone && first.current?.contains(opener.current) ? first.current.lies() : null;
    const { at } = hands.current;
    if (lie && lie.key === at) await sets(goes(lasts(620), calm, (t) => worlds.current.show(at, lie, t)));
    else hands.current.way?.stop();
    await back;
    await layer.current.animate({ opacity: [1, 0] }, { duration: ms('--dur'), easing: 'linear', fill: 'forwards' }).finished;
    dialog.current.close();
  }

  function onClosed() {
    hands.current.way?.stop();
    [layer.current, pill.current].forEach((el) => el?.getAnimations().forEach((move) => move.cancel()));
    letGo.current?.();
    letGo.current = null;
    if (gift.isDone) gift.again();
    else gift.close();
    setView('gift');
    setState('closed');
    onOpenChange(false);
  }
  useEffect(() => () => letGo.current?.(), []);

  // To give to something else: other hands, at the same place. If one is quick, the ones on their way hurry
  const world = WORLD_OF[gift.cause];
  useEffect(() => {
    const it = hands.current;
    if (state === 'closed' || state === 'closing' || gift.isDone) return;
    it.to = world;
    if (it.isChanging) it.way.hurry();
    if (it.isChanging || it.at === world) return;
    it.isChanging = true;
    (async () => {
      while (it.at !== it.to) {
        const { at, to } = it;
        if (!(await sets(goes(lasts(CHANGES), calm, (t) => worlds.current?.show(at, to, t))))) break;
        it.at = to;
      }
      it.isChanging = false;
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world, state]);

  // How much one gives: the hands take it, always in the same way
  const { picked } = gift;
  useEffect(() => {
    const it = hands.current;
    if (picked === null || state === 'closed' || it.isChanging || still()) return;
    const { at } = it;
    sets(goes(TAKES, (t) => t, (t) => worlds.current?.show(at, at, 0, 1 + 0.045 * Math.sin(Math.PI * t) ** 2)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picked]);

  // From step to step, and to the thanks
  const next = gift.isDone ? 'done' : gift.step;
  useLayoutEffect(() => {
    if (view === next || state === 'closed') return;
    const go = async () => {
      const leaves = [...sheet.current.querySelectorAll('[data-leaves]')];
      const thanks = next === 'done';
      await Promise.all(leaves.map((el) => el.animate(
        { opacity: [1, 0], transform: ['none', `translateY(${still() ? 0 : thanks ? 36 : -8}px)`] },
        { duration: thanks ? 420 : ms('--dur-quick'), easing: token('--ease-tone'), fill: 'forwards' },
      ).finished)).catch(() => {});
      if (!dialog.current?.open) return;
      flushSync(() => setView(next));
      sheet.current.querySelector('.hands-giving__scroll').scrollTop = 0;
      const name = next === 'details' && matchMedia('(pointer: fine)').matches && gift.details.fields.name.current;
      (name || said.current)?.focus({ preventScroll: true, ...(!name && { focusVisible: false }) });
    };
    go();
    if (next === 'done') thank();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next]);

  async function thank() {
    const { at } = hands.current;
    hands.current.isChanging = false;
    if (still()) {
      await sets(goes(ms('--dur-slow'), calm, (t) => worlds.current?.show(at, 'far', t)));
    } else {
      const isThere = await sets(goes(THANKS_COMES, calm, (t) => worlds.current?.show(at, 'near', t)));
      if (isThere) await sets(goes(STEPS_BACK, glides, (t) => worlds.current?.show('near', 'far', t)));
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    if (gift.isSending || view !== next) return;
    if (view === 'details') gift.submit();
    else if (!gift.next()) {
      // (a phone's keys don't come up unasked)
      const missing = sheet.current.querySelector(matchMedia('(pointer: fine)').matches ? `#${ID}-own` : '.warm-pick__one');
      missing.focus({ focusVisible: false });
    }
  }

  function again() {
    const it = hands.current;
    gift.again();
    setView('gift');
    it.at = world;
    it.to = world;
    sets(goes(lasts(THANKS_COMES), calm, (t) => worlds.current?.show('far', world, t)));
  }

  return (
    <dialog
      ref={dialog}
      id={ID}
      className="hands-giving"
      data-state={state}
      data-view={view}
      aria-labelledby={TITLE}
      onClose={onClosed}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div ref={layer} className="hands-giving__layer">
        <HandsWorlds ref={worlds} places={[...places, ...THANKS]} alt={false} />
      </div>
      <div ref={sheet} className="hands-giving__sheet">
        <div className="hands-giving__scroll no-bar">
          <form id={FORM} className="hands-giving__form" key={view} onSubmit={onSubmit} noValidate aria-busy={gift.isSending || undefined} inert={gift.isSending}>
            {view === 'gift' && (
              <>
                <h2 ref={said} className="hands-giving__title t-heading" id={TITLE} tabIndex={-1} data-leaves>{words.heading}</h2>
                <div data-leaves>
                  <Tabs
                    className="hands-giving__tabs"
                    label={words.heading}
                    items={gift.tabs.map((tab) => ({ id: tab, label: words.tabs[tab] }))}
                    value={gift.tab}
                    onChange={(tab) => {
                      setLeft(tab === 'monthly' && !gift.summary.cause.monthly);
                      gift.setTab(tab);
                    }}
                  >
                    <div className="hands-giving__what">
                      <p className="hands-giving__label t-meta t-strong" aria-hidden="true">{words.cause.label}</p>
                      <HandsNames
                        key={gift.causes.length}
                        items={gift.causes.map(({ key, name }) => ({ key, title: name }))}
                        on={gift.causes.findIndex(({ key }) => key === gift.cause)}
                        label={words.cause.label}
                        onChoose={(i, key) => gift.setCause(key)}
                      />
                      {isLeft && isMonthly && <p className="hands-giving__says t-meta" role="status">{words.cause.onceOnly}</p>}
                    </div>
                    <HandsAmount id={ID} words={words} gift={gift} />
                    {isMonthly && (
                      <div className="hands-giving__long">
                        <p className="hands-giving__label t-meta t-strong" aria-hidden="true">{words.duration.label}</p>
                        <WarmPick
                          label={words.duration.label}
                          items={Object.entries(words.duration.options).map(([months, name]) => ({ key: Number(months), name }))}
                          chosen={gift.months}
                          onChoose={gift.setMonths}
                        />
                        <p className="hands-giving__says t-meta">{words.amount.monthlyNote}</p>
                      </div>
                    )}
                  </Tabs>
                </div>
              </>
            )}
            {view === 'details' && (
              <>
                <h2 ref={said} className="hands-giving__title t-heading" id={TITLE} tabIndex={-1} data-leaves>{words.steps.details}</h2>
                <div data-leaves>
                  <AnsweredLine className="hands-giving__told t-body-s" edit={words.edit} onClick={() => gift.goTo('gift')}>
                    <span className="hands-giving__given">{giftLine(gift.summary, words)}</span>
                  </AnsweredLine>
                </div>
                <div data-leaves><WarmAbout id={ID} words={words} gift={about.current} turn={now} /></div>
                <p className="hands-giving__note t-meta" data-leaves>{words.note}</p>
              </>
            )}
            {isDone && given.current && (
              <div className="hands-giving__thanks">
                <h2 ref={said} className="hands-giving__title t-title-s" id={TITLE} tabIndex={-1}>{words.done.title}</h2>
                <p className="hands-giving__text t-body">{given.current.monthly ? words.done.monthly : words.done.text}</p>
                <p className="hands-giving__what-was t-statement-s">{giftLine(given.current, words)}</p>
                <Button className="hands-giving__again" variant="text" onClick={again}>{words.done.again}</Button>
              </div>
            )}
          </form>
        </div>
        {!isDone && (
          <div className="hands-giving__foot">
            {gift.isFailed && <p className="hands-giving__failure t-meta" role="alert">{words.failure}</p>}
            <PanelAction
              ref={pill}
              type="submit"
              form={FORM}
              face={from.hasGone ? (view === 'details' ? 'send' : 'next') : 'opener'}
              busy={gift.isSending}
              sending={words.sending}
              faces={{
                opener: { label: from.label, icon: from.hasArrow && <ArrowIcon /> },
                next: { label: words.continue, icon: <ArrowIcon /> },
                send: { label: words.button, icon: <ArrowIcon /> },
              }}
            />
          </div>
        )}
      </div>
      <button type="button" className="hands-giving__close" aria-label={words.close} onClick={close}><PenIcon name="close" /></button>
    </dialog>
  );
}
