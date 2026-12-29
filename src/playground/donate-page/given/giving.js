/*
  What one can give to, and how much. All it knows is what the page offers; how giving works is useGift.js.

    causes     [{ key, name, within, monthly? }] in the order they are offered. `monthly` true: it can be given every month (the monthly tab lists only
               those). `within` is the name as it stands inside a sentence ("I offer ₹2,500 for Annadanam."). A button of the page's words names its cause by `key` (words.js).
    fallback   the cause chosen when none was asked for
    amounts    the amounts to choose from, in rupees, by tab: { once, monthly }
    durations  the monthly tab's lengths, in months; `defaultDuration` is chosen at first (words.form.duration says each in words)

  DRAFTS. Which causes may be monthly is not said by the document (a season's campaign is taken to be one-time). The names are the document's own
  phrases, except the general offering's, which is written here, and every `within`. The monthly amounts are those of the form in use today (2,100, 5,100, 11,000 and
  21,000); the one-time amounts and the lengths other than a year are drafts. No amount says what it buys.
  Nothing here is a payment service, a bank or a card: the page asks, and send.js pretends (README.md).
*/

export const MIN_AMOUNT = 1;

const CAUSES = [
  { key: 'winter', name: 'Saadho Winter Seva', within: 'Saadho Winter Seva', monthly: false },
  { key: 'annadanam', name: 'Annadanam', within: 'Annadanam', monthly: true },
  { key: 'ashram', name: 'Ashram Expansion', within: 'the ashram', monthly: true },
  // Draft name
  { key: 'general', name: 'All of Saadho’s seva', within: 'all of Saadho’s seva', monthly: true },
];

export const giving = {
  causes: CAUSES,
  fallback: 'general',
  amounts: { once: [1100, 2500, 5100, 11000], monthly: [2100, 5100, 11000, 21000] },
  durations: [6, 12, 24, 36],
  defaultDuration: 12,
};

/** The giving while the campaign runs (`true`), or while it doesn't: no cause for it (words.js, `wordsOf`). */
export const givingOf = (winter = true) => (winter ? giving : { ...giving, causes: CAUSES.filter(({ key }) => key !== 'winter') });

/** An amount as it is written: 11000 is ₹11,000. */
export const rupees = (amount) => `₹${amount.toLocaleString('en-IN')}`;
