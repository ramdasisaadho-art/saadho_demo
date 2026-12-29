/*
  Where each form's answers go, by the form's name (its file in content/forms). A send is
    (answers, { signal }) => Promise of what the panel says next
  It resolves once the answers are safely kept, and rejects when they aren't: the panel then says
  so, and keeps what was written. `signal` stops it when the panel is closed before it is done.

  Prototype: nothing is sent. Each waits a moment, as sending would, and the answers stay on the
  page. A real endpoint is a fetch() in its place, and must return:

    join   answers { name, email, phone, city, country }
           → { inviteUrl }, the https:// address of the WhatsApp group
    ask    answers { question, name, email, phone, city, country }
           → nothing; only that it was received
    mahashivratri-intent (and any other application, `kind: apply`)
           answers { name, email, phone, birth, city, country, completed, before, intention }
           → nothing; only that it was received
           birth is "1984-03-24"; completed a list of the choices' own words, ["None of the above"] by itself;
           before true, false, or null where it was left unanswered. A date of birth is personal: over https only,
           and in no address, log or analytics

  donate answers { cause, monthly, amount, months?, name, email, phone, city, country, receipt? }
           → nothing; only that it was received
           amount whole rupees; months only for a monthly offering; receipt only of someone in India: false, or { taxId, address } (a PAN or an
           Aadhaar number, tidied, and the address). The prototype takes no payment: a real one would answer with where to pay. The tax number is
           private, as a date of birth is: over https only, and in no address, log or analytics

  phone is "+91 98765 43210" and country two letters, "IN". A response that isn't ok must be thrown:
  fetch() doesn't by itself.
*/

const PREVIEW_MS = 1500;
// Prototype: an address of a domain reserved for examples, which goes nowhere
const PREVIEW_INVITE = 'https://example.invalid/saadho-satsang';

/** Prototype: a send that keeps nothing, and answers with `result`. */
const pretend = (result) => (_answers, { signal }) =>
  new Promise((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', stop);
      resolve(result);
    }, PREVIEW_MS);
    if (signal.aborted) stop();
    else signal.addEventListener('abort', stop, { once: true });
  });

const SENDS = {
  join: pretend({ inviteUrl: PREVIEW_INVITE }),
  ask: pretend(),
  'mahashivratri-intent': pretend(),
  // The Seva page's application, for any of its roles (playground/seva-page/given/apply.js)
  'seva-apply': pretend(),
  // The Donate page's gift (playground/donate-page/given/useGift.js). No payment is taken here
  donate: pretend(),
};

/** Whether it is said here where a form goes (formNamed asks, as the site builds). */
export const hasSend = (form) => Object.hasOwn(SENDS, form);

/** Sends a form's answers. */
export const send = (form, answers, options) => SENDS[form](answers, options);
