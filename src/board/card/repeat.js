/*
  A press on one screen happens on the others too: each is a window of its own, so what a hand does in one is done again in the rest, on the
  element that stands in the same place and says the same, or else on the one of the same words. Where there is none, or it can't be seen
  there, nothing happens there. Only what a hand did (isTrusted) is repeated, or it would go round.

  Not repeated: what starts a video (it would sound three times), sends a form, or leads away; and a press that the component tells of itself,
  whose state goes to every screen by the address (playground/tools/Alone.jsx, `went`). The clipboard is only the hand's.
*/
const PRESS = 'button, a[href], input, select, textarea, summary, label, [role="button"], [role="option"], [role="tab"], [tabindex]';
const ROOM = '.stages';
const FILM = 'iframe, video, audio';
/** How much of its words tells an element from another. */
const ENOUGH = 60;

const saysOf = (el) => (el.getAttribute('aria-label') || el.textContent || el.placeholder || el.labels?.[0]?.textContent || el.name || '').trim().replace(/\s+/g, ' ').slice(0, ENOUGH);

/** The element of another window that stands for this one there, or null. */
function sameIn(win, el) {
  // A sheet lies outside of what is drawn, on the page itself
  const from = el.closest(ROOM) ?? el.ownerDocument.body;
  const room = from.matches(ROOM) ? win.document.querySelector(ROOM) : win.document.body;
  if (!room || !from.contains(el)) return null;
  const steps = [];
  for (let one = el; one !== from; one = one.parentElement) steps.unshift([one.tagName, [...one.parentElement.children].indexOf(one)]);
  const there = steps.reduce((one, [tag, i]) => (one?.children[i]?.tagName === tag ? one.children[i] : null), room);
  const says = saysOf(el);
  if (there && saysOf(there) === says) return there;
  if (!says || !el.matches(PRESS)) return null;
  const alike = (where) => [...where.querySelectorAll(el.tagName)].filter((one) => saysOf(one) === says);
  return alike(room)[alike(from).indexOf(el)] ?? null;
}

const isSeen = (el) => !el.closest('[inert]') && el.checkVisibility({ visibilityProperty: true });

function send(el, Kind, type, more) {
  const win = el.ownerDocument.defaultView;
  const { left, top, width, height } = el.getBoundingClientRect();
  el.dispatchEvent(new win[Kind](type, { bubbles: true, cancelable: true, composed: true, view: win, clientX: left + width / 2, clientY: top + height / 2, ...more }));
}

const MOUSE = { pointerType: 'mouse', pointerId: 1, isPrimary: true };

function press(el) {
  const { navigator } = el.ownerDocument.defaultView;
  // The others show “Copied” as well, and copy nothing: a window without the keyboard isn't let, and would say that it failed
  const own = navigator.clipboard && Object.getOwnPropertyDescriptor(navigator.clipboard, 'writeText');
  if (navigator.clipboard) Object.defineProperty(navigator.clipboard, 'writeText', { configurable: true, value: async () => {} });
  for (const what of ['down', 'up']) {
    send(el, 'PointerEvent', `pointer${what}`, MOUSE);
    send(el, 'MouseEvent', `mouse${what}`);
  }
  el.click();
  if (!navigator.clipboard) return;
  if (own) Object.defineProperty(navigator.clipboard, 'writeText', own);
  else delete navigator.clipboard.writeText;
}

/** The value of a field, as if it were typed: React hears of it only by the browser's own setter. */
function write(el, value) {
  const { [`HTML${{ TEXTAREA: 'TextArea', SELECT: 'Select' }[el.tagName] ?? 'Input'}Element`]: Field } = el.ownerDocument.defaultView;
  Object.getOwnPropertyDescriptor(Field.prototype, 'value').set.call(el, value);
  send(el, 'Event', 'input');
  send(el, 'Event', 'change');
}

/** The pointer on an element, for its :hover (playground/tools/asIf.js) and for its script. */
const pointed = new WeakMap(); // each window's: { el, marked }
function pointAt(win, el) {
  const was = pointed.get(win);
  if (was?.el === el) return;
  was?.marked.forEach((one) => one.dataset.as === 'hover' && delete one.dataset.as);
  if (was?.el.isConnected) for (const [Kind, type] of [['PointerEvent', 'pointerout'], ['MouseEvent', 'mouseout']]) send(was.el, Kind, type, { ...MOUSE, relatedTarget: el });
  pointed.delete(win);
  if (!el) return;
  const marked = [];
  for (let one = el; one && !one.matches(ROOM); one = one.parentElement) {
    // One that is shown so by its state stays as it is
    if (one.dataset.as) continue;
    one.dataset.as = 'hover';
    marked.push(one);
  }
  pointed.set(win, { el, marked });
  for (const [Kind, type] of [['PointerEvent', 'pointerover'], ['MouseEvent', 'mouseover'], ['PointerEvent', 'pointermove']]) send(el, Kind, type, { ...MOUSE, relatedTarget: was?.el ?? null });
}

/** A field that is written in; a box to tick, or a choice of one, is pressed. */
const isWritten = (el) => el.matches('textarea, select, input:not([type="checkbox"], [type="radio"], [type="file"], [type="password"])');
const isLeftAlone = (el) => {
  const to = el.closest(PRESS);
  return Boolean(to && ((to.form && to.type === 'submit') || to.type === 'file' || to.target === '_blank'));
};

/** A field is known by its label; what stands in it is being changed. */
function sameField(win, el) {
  const there = sameIn(win, el);
  return there && there.tagName === el.tagName && isWritten(there) ? there : null;
}

/**
 * Listens in a component's window. others(): the windows it is repeated in
 */
export function repeatFrom(win, others) {
  const { document: doc } = win;
  /** Does it there too, unless the component has told of it, or a video has begun: that is known once the press has done its work. */
  const later = (el, act) => {
    const all = others().map((other) => sameIn(other, el)).filter((one) => one && isSeen(one));
    const films = doc.querySelectorAll(FILM).length;
    let isTold = false;
    const hear = ({ detail }) => (isTold ||= detail.from === win);
    const words = ['playground:went', 'playground:leads'];
    words.forEach((word) => window.addEventListener(word, hear));
    setTimeout(() => {
      words.forEach((word) => window.removeEventListener(word, hear));
      if (!isTold && doc.querySelectorAll(FILM).length <= films) all.filter((one) => one.isConnected).forEach(act);
    });
  };

  // A press on a label is one on its field too: that comes by itself
  let labelled = null;
  doc.addEventListener('click', ({ target, isTrusted }) => {
    const isEcho = labelled === target;
    labelled = null;
    if (!isTrusted || isEcho || isLeftAlone(target)) return;
    const el = target.closest(PRESS) ?? target;
    labelled = target.closest('label')?.control ?? null;
    later(el, press);
  }, true);
  doc.addEventListener('input', ({ target, isTrusted }) => {
    if (isTrusted && isWritten(target)) others().forEach((other) => {
      const el = sameField(other, target);
      if (el) write(el, target.value);
    });
  }, true);
  doc.addEventListener('keydown', (e) => {
    const { target, key, isTrusted, metaKey, ctrlKey, altKey } = e;
    // Letters are written, and Space and Enter press
    if (!isTrusted || metaKey || ctrlKey || altKey || !/^(Escape|Arrow|Home|End|Enter)/.test(key) || (key === 'Enter' && !isWritten(target)) || (key === 'Enter' && target.form)) return;
    later(target, (el) => send(el, 'KeyboardEvent', 'keydown', { key, code: e.code }));
  }, true);
  doc.addEventListener('pointerover', ({ target, isTrusted, pointerType }) => {
    if (isTrusted && pointerType === 'mouse') others().forEach((other) => pointAt(other, sameIn(other, target)));
  }, true);
  doc.documentElement.addEventListener('pointerleave', ({ isTrusted }) => isTrusted && others().forEach((other) => pointAt(other, null)));
}
