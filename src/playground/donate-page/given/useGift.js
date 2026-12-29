import { createRef, useEffect, useRef, useState } from 'react';
import { usePersonFields } from '#forms/fields/usePersonFields.js';
import { send } from '#forms/send.js';
import { MIN_AMOUNT } from './giving.js';

/*
  The state of giving, with no look of its own: a design draws it and says what it presses.

    const gift = useGift(givingOf(winter));      // once, in the component that holds the form; hand what it gives down

  WHAT IT GIVES (README.md has the longer story)

    tab, tabs, setTab          'once' | 'monthly'. One time first; monthly only once a button said `monthly` or it is pressed. `tabs` lists what there is
    causes, cause, setCause    what the tab can be given to (giving.js: on monthly, only those that can be monthly), the key chosen
    amounts, picked, pick(n)   the amounts of the tab (giving.js), the one chosen, or null
    own, ownField, onOwn(text) one's own amount, as digits: whole rupees, nothing else may be written or pasted. Spread `ownField` on an <input>
    amount                     the amount, in rupees: the own one if it is written, else the one picked; null while neither
    months, setMonths(n)       the monthly tab's length (giving.js, `durations`)
    summary                    { cause: {key, name, monthly}, monthly, amount, months } for a line of thanks
    start(button.gift)         what a button of the page's words says (`{ cause, monthly }`): chooses its tab and cause, and goes to the first step
    steps, step, stepIndex     ['gift', 'details'] and where one is; a design with all on one page never needs them
    next(), back(), goTo(step) from the first step, next() says if the amount is right and goes on; back and goTo only to a step one has been at
    details                    the person's fields, for the site's own <PersonFields id content={words.form.person} {...gift.details} /> (src/forms/fields)
    receipt                    the 80G receipt, see below
    errors                     what is missing, once someone has tried to go on or send: { amount: 'missing' | 'least', receipt, taxId, address, name, email, … }.
                               A code, never words: the words are words.form.errors, words.form.receipt and the fields' own
    submit()                   checks everything and sends. With the details not on the page (a step at a time, on the first step) it takes one to them
                               instead. Says false where something is missing: the first thing missing is focused
    status, isSending, isFailed, isDone     'idle' | 'sending' | 'failed' | 'done'
    again()                    after the thanks: an empty gift (the person's details stay, for the next)
    close()                    when the form closes: stops a sending, forgets what is private (below), is as at first (the amounts stay)

  THE RECEIPT. Only where the country written is India (receipt.isAsked) is it asked at all: "would you like the 80G receipt?", `receipt.wants` null until
  answered, then true or false, `receipt.choose(true)`. Only on yes (receipt.needsDetails) the PAN or Aadhaar number and the address (`receipt.taxIdField`,
  `receipt.addressField`, to spread on an <input> and a <textarea>; `receipt.refs` for focus). Without the receipt neither is asked nor kept: a no, or another
  country, empties them at once. Only the shape of the number is checked: a PAN is five letters, four digits and a letter; an Aadhaar number twelve digits.

  WHAT IS PRIVATE. The number and the address live in this hook's state and nowhere else: not in the address of the page, not in storage, not in a log,
  not in what the pretended sending gives back. They are emptied when the thanks comes, when the form is closed, and when the page goes. Don't put them in a
  prop that a piece writes to the address, and don't write them to the console.

  Nothing here is a payment: send.js (`donate`) only pretends, as for every form of the prototype.
*/

export const STEPS = ['gift', 'details'];
const MAX_DIGITS = 9;
const PAN = /^[A-Z]{5}\d{4}[A-Z]$/;
const AADHAAR = /^\d{12}$/;
const NO_RECEIPT = { wants: null, taxId: '', address: '' };
const NOT_TRIED = { gift: false, receipt: false };

const tidyTaxId = (text) => text.replace(/[\s-]/g, '').toUpperCase();
const isTaxId = (text) => PAN.test(text) || AADHAAR.test(text);

export function useGift(giving) {
  const details = usePersonFields();
  const [state, setState] = useState(() => ({
    tab: 'once', cause: giving.fallback, picked: null, own: '', months: giving.defaultDuration, step: 'gift', status: 'idle',
  }));
  // Private: see the top
  const [secret, setSecret] = useState(NO_RECEIPT);
  const [tried, setTried] = useState(NOT_TRIED);
  const request = useRef(null);
  const refs = useRef({ receipt: createRef(), taxId: createRef(), address: createRef() }).current;

  // What was chosen, as far as this giving still has it (the campaign may have ended, a tab may not hold a cause)
  const tabs = giving.causes.some((cause) => cause.monthly) ? ['once', 'monthly'] : ['once'];
  const tab = tabs.includes(state.tab) ? state.tab : 'once';
  const causes = giving.causes.filter((cause) => tab === 'once' || cause.monthly);
  const chosen = causes.find((cause) => cause.key === state.cause) ?? causes.find((cause) => cause.key === giving.fallback) ?? causes[0];
  const amounts = giving.amounts[tab];
  const picked = amounts.includes(state.picked) ? state.picked : null;
  const amount = state.own === '' ? picked : Number(state.own);
  const amountFault = amount === null ? 'missing' : amount < MIN_AMOUNT ? 'least' : null;

  const isIndia = details.values.country === 'IN';
  const taxId = tidyTaxId(secret.taxId);
  const receiptFaults = !isIndia ? {} : {
    ...(secret.wants === null && { receipt: 'missing' }),
    ...(secret.wants && !taxId && { taxId: 'missing' }),
    ...(secret.wants && taxId && !isTaxId(taxId) && { taxId: 'invalid' }),
    ...(secret.wants && !secret.address.trim() && { address: 'missing' }),
  };

  const forget = () => setSecret((now) => (now === NO_RECEIPT ? now : NO_RECEIPT));
  // Without the receipt neither number nor address is kept
  useEffect(() => {
    if (!isIndia) forget();
  }, [isIndia]);
  useEffect(() => () => request.current?.abort(), []);

  const update = (change) => setState((now) => ({ ...now, ...change }));
  const goTo = (step) => {
    if (STEPS.indexOf(step) <= STEPS.indexOf(state.step)) update({ step });
  };

  function reset(clearAmounts) {
    request.current?.abort();
    request.current = null;
    forget();
    setTried(NOT_TRIED);
    details.resetErrors();
    update({ step: 'gift', status: 'idle', ...(clearAmounts && { picked: null, own: '' }) });
  }

  // Whole rupees only: whatever is typed or pasted that is not a figure goes
  const onOwn = (text) => update({ own: text.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, MAX_DIGITS), picked: null });

  function start({ cause, monthly } = {}) {
    if (state.status === 'sending') return;
    setTried(NOT_TRIED);
    update({ tab: monthly && tabs.includes('monthly') ? 'monthly' : 'once', ...(cause && { cause }), step: 'gift', status: 'idle' });
  }

  function next() {
    setTried((now) => ({ ...now, gift: true }));
    if (amountFault) return false;
    update({ step: 'details' });
    return true;
  }

  async function submit() {
    if (state.status === 'sending' || state.status === 'done') return false;
    setTried((now) => ({ ...now, gift: true }));
    if (amountFault) {
      update({ step: 'gift' });
      return false;
    }
    // Fields that aren't on the page can't be checked or focused: they are shown first
    if (!details.asks.every((key) => details.fields[key].current)) {
      update({ step: 'details' });
      return false;
    }
    setTried((now) => ({ ...now, receipt: true }));
    const person = details.validate();
    const missing = ['receipt', 'taxId', 'address'].find((key) => receiptFaults[key]);
    if (!person || missing) {
      if (person) refs[missing].current?.focus();
      return false;
    }
    const answers = {
      cause: chosen.key,
      monthly: tab === 'monthly',
      amount,
      ...(tab === 'monthly' && { months: state.months }),
      ...person,
      // Only of someone in India, and the number and address only with a yes
      ...(isIndia && { receipt: secret.wants ? { taxId, address: secret.address.trim() } : false }),
    };
    const pending = new AbortController();
    request.current = pending;
    update({ status: 'sending' });
    try {
      await send('donate', answers, { signal: pending.signal });
      if (pending.signal.aborted) return false;
      forget();
      update({ status: 'done' });
      return true;
    } catch {
      if (!pending.signal.aborted) update({ status: 'failed' });
      return false;
    } finally {
      if (request.current === pending) request.current = null;
    }
  }

  return {
    tab, tabs, setTab: (to) => update({ tab: to }),
    causes, cause: chosen.key, setCause: (key) => update({ cause: key }),
    amounts, picked, pick: (n) => update({ picked: n, own: '' }),
    own: state.own,
    onOwn,
    ownField: {
      value: state.own,
      onChange: (e) => onOwn(e.target.value),
      inputMode: 'numeric',
      autoComplete: 'off',
      'aria-invalid': Boolean(tried.gift && amountFault),
    },
    amount,
    months: state.months, setMonths: (months) => update({ months }),
    summary: { cause: chosen, monthly: tab === 'monthly', amount, months: tab === 'monthly' ? state.months : null },
    start,
    steps: STEPS, step: state.step, stepIndex: STEPS.indexOf(state.step),
    next, back: () => update({ step: 'gift' }), goTo,
    details,
    receipt: {
      isAsked: isIndia,
      wants: secret.wants,
      // A no empties the number and the address at once
      choose: (wants) => setSecret(wants ? (now) => ({ ...now, wants: true }) : { ...NO_RECEIPT, wants: false }),
      needsDetails: isIndia && secret.wants === true,
      taxIdField: {
        ref: refs.taxId,
        value: secret.taxId,
        onChange: (e) => setSecret((now) => ({ ...now, taxId: e.target.value.slice(0, 24) })),
        onBlur: () => setSecret((now) => ({ ...now, taxId: tidyTaxId(now.taxId) })),
        autoComplete: 'off',
        autoCapitalize: 'characters',
        spellCheck: false,
        'aria-invalid': Boolean(tried.receipt && receiptFaults.taxId),
      },
      addressField: {
        ref: refs.address,
        value: secret.address,
        onChange: (e) => setSecret((now) => ({ ...now, address: e.target.value })),
        autoComplete: 'street-address',
        'aria-invalid': Boolean(tried.receipt && receiptFaults.address),
      },
      refs,
    },
    errors: {
      ...details.errors,
      ...(tried.gift && amountFault && { amount: amountFault }),
      ...(tried.receipt && receiptFaults),
    },
    submit,
    status: state.status,
    isSending: state.status === 'sending',
    isFailed: state.status === 'failed',
    isDone: state.status === 'done',
    again: () => reset(true),
    close: () => reset(false),
  };
}
