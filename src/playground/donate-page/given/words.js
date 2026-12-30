import { parse } from 'yaml';
import intentWords from '/content/forms/mahashivratri-intent.yaml?raw';
import sharedWords from '/content/forms/shared.yaml?raw';

/*
  Every word of the Donate page, by section, as the document has it (archive/docs/5. Donate Updated.docx), typographic marks included, Hindi too.
  A page draws these and never writes a word of its own. The document's own notes (in brackets, "Interim design as shared", "Extra lines to be
  used somewhere") are not words of the page. One slip of the document is mended: "Loosens the grip of the mind (मुक्ति)." stood twice.

    meta        title, description: for the head of the page
    hero        title, second, label, hint, note, slides [{ key, title, line, … , buttons }]   (`title` and `second` are the page's own title, cut from `meta.title`: the first thing one reads)
    dana        sanskrit, eyebrow, heading, quote, intro, items [{ title, hindi, text }]
    streams     eyebrow, heading, intro, groups [{ title, items [{ title, text }] }]
    winter      pill, heading, text, cards, facts, buttons        (the campaign: only while it runs, see below)
    nitya       eyebrow, heading, quote, text, button
    fires       heading, text, five                               (its picture is a gallery of seekers' moments: ashram seva, Annadanam, satsangs, sangha gatherings)
    prayer      heading, text, button, pause, wish                (`pause` and `wish` are cut out of `text` by code, below)
    bar         label, line, button                               (the bar at the bottom of a phone)
    form        heading, tabs, note, and the small words of giving (below)
    extra       annadanam                                         (the document's "extra lines": to be used somewhere, the owner says where)

  A BUTTON is one of two:
    { label, gift: { cause, monthly } }   opens the giving, with that cause and that tab chosen: `cause` is a key of giving.js, `monthly` true for the
                                          monthly tab, false for the one-time. Give it to `useGift(…).start(button.gift)`, and show the form.
    { label, to }                         leads away, or to a place on the page.
  `title` of an item is its first words: the document sets a colon or a full stop after them (and the Hindi, `hindi`, in brackets before the full stop):
  a design may set them apart, and they need no mark of their own. A quotation is `quote: { text, name }`: the document sets quotation marks round
  the text and a dash before the name, which <Quote marks name=… /> draws.

  THE CAMPAIGN. Winter Seva runs for one season. While it doesn't, `wordsOf(false)` has no `winter` section, no slide for it, and `givingOf(false)` no
  cause for it: a page asks `words.winter`, and shows its section and its slide only if it is there. Both are to be tried (the state `no-winter`).

  DRAFTS. `hero.label`, `fires.five` and the small words of giving, from `form.button` on (`form.edit` and `form.close` are the site's own), are not in the document: they were written here, in its voice, to try the pages with, and
  are for the owner to change (the reason beside the number for the receipt, and the sentences of the monthly offering, are the old forms'). So is
  where "Know More" leads, and the name of the general offering (giving.js).
*/

const { fields: person, sending, failure, close } = parse(sharedWords);
const { edit } = parse(intentWords);

// The prayer is the document's one paragraph. The first sentence stands alone over the last button of a form (`pause`), and the last words
// of its second finish the sentence of a gift (`wish`): both are cut out of it, never written again
const PRAYER = 'Before you give, pause for a moment. Offer it with a quiet wish for the well-being of whoever it reaches. Given this way, your offering becomes a prayer.';
const WISH = PRAYER.match(/with a quiet wish[^.]*/)[0];

// The document's title of the page, "Donate to Saadho | Dāna, a Sacred Offering". Its first screen begins with Winter Seva, and one didn't see that this is
// where one gives: so the first screen says it, in these words (the owner, 2026-12-30)
const TITLE = 'Donate to Saadho | Dāna, a Sacred Offering';
const [donate, offering] = TITLE.split(' | ');

/** The whole of it, while the campaign runs. A page is given `wordsOf(winter)`: the same, or without the campaign. */
export const words = {
  meta: {
    title: TITLE,
    description: 'With each offering, the heart grows a little fuller, and the mind relaxes its hold on "mine". In our tradition, Dāna walks beside seva and sadhana as a path of inner growth. Offer yours, of any size and from anywhere in the world. Your offering may bring warm caps and socks to thousands through Saadho Winter Seva, serve meals cooked in prayer through Annadanam, carry Gurudev Sri Anish\'s teachings to hearts across the world, and support many more of Saadho\'s seva initiatives. Offer it once or let it become a monthly offering.',
  },

  hero: {
    title: donate,
    second: offering,
    // DRAFT: what the row of slides is called, read out only
    label: 'What you can give to',
    hint: 'Swipe →',
    // Below the slides
    note: '80G tax exemption for donors in India',
    slides: [
      {
        key: 'winter',
        title: 'Saadho Winter Seva',
        line: 'An offering of warmth for the coldest months.',
        // It follows the line, and stands apart from the facts
        last: 'Last winter, 21,000+ lives were touched',
        // The document joins them with " · "
        facts: ['Nov 2026 – Feb 2027', '30,000+ Lives to Reach', 'North India & beyond'],
        buttons: [
          { label: 'Donate to Winter Seva', gift: { cause: 'winter', monthly: false } },
          // DRAFT address: the document doesn't say where "Know More" leads
          { label: 'Know More', to: '/winter-seva' },
        ],
      },
      {
        key: 'annadanam',
        title: 'Sacred Annadanam',
        line: 'Every day at the ashram, meals are cooked with prayer and served as prasad to every seeker and volunteer who arrives. Your offering keeps the ashram’s kitchen serving with love.',
        buttons: [{ label: 'Donate to Annadanam', gift: { cause: 'annadanam', monthly: false } }],
      },
      {
        key: 'ashram',
        title: 'Ashram Expansion',
        // The document gives two texts, joined by "Or": the owner chooses one, and the other goes
        line: 'A living field of energy where seekers commune with their higher self.',
        lineOr: 'Help the ashram grow into a home for every seeker\'s inner journey.',
        buttons: [{ label: 'Donate to the Ashram', gift: { cause: 'ashram', monthly: false } }],
      },
      {
        key: 'monthly',
        title: 'Nitya Dāna, a Monthly Offering',
        line: 'A small offering each month keeps the seva of Jagat Kalyan flowing, all year round.',
        buttons: [{ label: 'Begin Monthly Dāna', gift: { cause: 'general', monthly: true } }],
      },
    ],
  },

  dana: {
    sanskrit: '॥ दानं परमो धर्मः ॥',
    eyebrow: 'The inner power of Dāna',
    heading: 'Dāna transforms the one who gives',
    quote: { text: 'Wherever the feeling to give arises, allow it to move.', name: 'Gurudev Sri Anish' },
    intro: 'In our tradition, Dāna stands beside seva, sangha and sadhana. Its deepest work happens inside the giver:',
    items: [
      { title: 'Loosens the grip of the mind', hindi: 'मुक्ति', text: 'The mind wants to keep everything for itself. Each time you open your heart and give, that grip begins to ease.' },
      { title: 'Purifies wealth', hindi: 'शुद्धि', text: 'When you share what you earn, your money becomes prasad: a blessing you receive with gratitude and pass on to others. Your wealth becomes a way to serve.' },
      { title: 'Lightens the load of karma', hindi: 'कर्म-क्षय', text: 'Dāna lightens the karmic load you carry and gives you inner strength.' },
      { title: 'Dissolves the ego', hindi: 'अहं-विलय', text: 'Each act of open-hearted giving quietens the "I", and the walls between you and others slowly soften.' },
    ],
  },

  streams: {
    eyebrow: 'Where your offering flows',
    heading: 'Two sacred streams',
    intro: 'Every offering supports two streams: carrying Gurudev\'s teachings to seekers across the world, and sustaining the ashram as a space for transformation.',
    groups: [
      {
        title: 'Gurudev\'s teachings, worldwide',
        items: [
          { title: 'Satsangs', text: 'Live online and in-person satsangs, where seekers across continents sit in Gurudev\'s presence and receive.' },
          { title: 'Books and media', text: 'Books, films and podcasts that carry Gurudev\'s teachings to every seeker.' },
          { title: 'Technology', text: 'The quiet backbone that brings satsangs and teachings to seekers around the world.' },
        ],
      },
      {
        title: 'Ashram seva',
        items: [
          { title: 'Sustaining the ashram', text: 'Caring for and expanding a consecrated space where seekers gather to turn inward.' },
          { title: 'Annadanam', text: 'Every day at the ashram, meals are prepared with prayer and served as prasad to every sadhak, seeker and sevak who arrives.' },
        ],
      },
    ],
  },

  // Only while the campaign runs (see above)
  winter: {
    pill: 'Saadho Winter Seva 2026–27',
    heading: 'Woollen caps and socks for the coldest months',
    text: 'Guided by Gurudev Sri Anish, Saadho volunteers go out through the coldest months to old-age homes, orphanages and anyone facing the cold on the streets, carrying woollen caps and socks, and with them, the warmth of the heart and unconditional love.',
    // The two photo cards
    cards: ['Woollen caps', 'Woollen socks'],
    // The document joins them with " · "
    facts: ['Nov 2026 – Feb 2027', '30,000+ lives to reach', 'North India and beyond'],
    buttons: [
      { label: 'Donate to Winter Seva', gift: { cause: 'winter', monthly: false } },
      // DRAFT address, as in the hero
      { label: 'Know More', to: '/winter-seva' },
    ],
  },

  nitya: {
    eyebrow: 'Giving as a daily practice',
    heading: 'Let your giving flow like the Ganga',
    quote: { text: 'When the Ganga flows, she does not choose who may receive her water.', name: 'Gurudev Sri Anish' },
    text: 'Just as daily sadhana steadies the mind, Nitya Dāna steadies the heart. Month after month, your hands and heart open a little more. You become part of a steady stream of seva for the good of all, and you stay in remembrance, gratitude and service.',
    button: { label: 'Begin Monthly Dāna', gift: { cause: 'general', monthly: true } },
  },

  fires: {
    heading: 'Igniting the Five Fires: Glimpses of the Sangha',
    text: 'Gurudev teaches that a seeker\'s journey grows strongest when five fires burn together: Ishta, Guru, sadhana, sangha and seva. Your offering helps keep these fires alive.',
    // DRAFT: the five, by name, with the site's emblem for each (<Emblem name=…>). `word` is as the sentence above has it
    five: [
      { name: 'Ishta', word: 'Ishta', emblem: 'isht' },
      { name: 'Guru', word: 'Guru', emblem: 'guru' },
      { name: 'Sadhana', word: 'sadhana', emblem: 'sadhana' },
      { name: 'Sangha', word: 'sangha', emblem: 'sangha' },
      { name: 'Seva', word: 'seva', emblem: 'seva' },
    ],
  },

  prayer: {
    heading: 'Let Your Offering Become a Prayer',
    text: PRAYER,
    // "Before you give, pause for a moment."
    pause: PRAYER.slice(0, PRAYER.indexOf('.') + 1),
    // "with a quiet wish for the well-being of whoever it reaches"
    wish: WISH,
    button: { label: 'Offer Dāna', gift: { cause: 'general', monthly: false } },
  },

  // The bar that stands at the bottom of a phone
  bar: {
    label: 'Dāna · 80G',
    line: 'A sacred offering',
    button: { label: 'Offer Dāna', gift: { cause: 'general', monthly: false } },
  },

  form: {
    heading: 'Dāna: A Sacred Offering',
    // Keys are useGift's `tab`: 'once' and 'monthly'
    tabs: { once: 'One-Time Offering', monthly: 'Monthly Offering (Nitya Dāna)' },
    // Below the button that sends it
    note: 'Every offering, of any size, is received with gratitude and used with care. Donors in India are eligible for 80G tax exemption.',

    // ---- DRAFTS, in the document's voice: for the owner to change ----
    // The document calls it "the Offer button"
    button: 'Offer Dāna',
    // The steps of the giving (useGift's `steps`), for a design that goes through them one at a time
    steps: { gift: 'Your offering', details: 'About you' },
    cause: {
      label: 'Your offering goes to',
      // A cause that is given once only, said where one turns to the monthly tab with it: the cause then becomes the general one
      onceOnly: 'Saadho Winter Seva is a one-time offering.',
    },
    amount: {
      label: 'Your offering',
      own: 'Or an amount of your own',
      currency: 'Rupees',
      // Beside the amount of the monthly tab, and under it
      monthly: 'each month',
      monthlyNote: 'Your offering will be charged on the same date each month.',
    },
    // The monthly tab only. The keys are the months (giving.js, `durations`)
    duration: {
      label: 'For how long',
      note: 'Your offering will be received each month for this period.',
      options: { 6: '6 months', 12: '1 year', 24: '2 years', 36: '3 years' },
    },
    // Asked only of someone in India; `taxId` and `address` only if the answer is yes
    receipt: {
      question: 'Would you like a receipt for the 80G tax exemption?',
      yes: 'Yes, please',
      no: 'No, thank you',
      missing: 'Please choose',
      taxId: { label: 'PAN or Aadhaar number', reason: 'Required to generate an 80G receipt for the donation.', missing: 'Please add your PAN or Aadhaar number', invalid: 'Please check this number' },
      address: { label: 'Address', reason: 'It stands on the receipt.', missing: 'Please add your address' },
    },
    // Where each fault stands: useGift's `errors.amount`
    errors: { amount: { missing: 'Please choose an amount, or write your own', least: 'An offering may begin at ₹1' } },
    continue: 'Continue',
    back: 'Back',
    // The gift as one line, folded, with the way back to it (the Form of Intent's own word, and the site's own for every form)
    edit,
    close,
    // A gift told as a sentence ({amount}, {cause}, {duration}, {name}, … are what was chosen or written; a cause stands as its `within`, giving.js).
    // `once` and `monthly` end with a full stop: to finish it with the wish, take that away and add `, ${prayer.wish}.`. `person` and `receipt` are lines of the letter
    sentence: {
      once: 'I offer {amount} for {cause}.',
      monthly: 'Each month I offer {amount} for {cause}, for {duration}.',
      wish: WISH,
      person: ['My name is {name} and I live in {city}, {country}.', 'Write to me at {email} or on WhatsApp {phone}.'],
      receipt: ['My PAN or Aadhaar number is {taxId},', 'and my address is {address}.'],
    },
    // What the form says as it works; the site's own words for every form (content/forms/shared.yaml)
    sending,
    failure,
    // After it. `monthly` is for the monthly tab. What was given is useGift's `summary`
    done: {
      title: 'Your offering is received with gratitude',
      text: 'Thank you. May it reach whoever needs it, and may it return to you as peace.',
      monthly: 'Thank you. Month after month, may your giving flow, and may it return to you as peace.',
      again: 'Offer again',
    },
    // What it asks of a person: the site's own, for every form (content/forms/shared.yaml, `fields`). <PersonFields content={words.form.person} … />
    person,
  },

  // The document's "extra lines to be used somewhere", about Annadanam. Which section they belong to is for the owner to say
  extra: {
    annadanam: 'Every day at the ashram, meals are cooked with prayer and served as prasad to every seeker and volunteer who arrives. In Indian homes, families have always bought a little extra grain for any unexpected guests who might come to visit. Annadanam carries that same spirit: when we feed one another, the meal becomes sacred. Your offering keeps the ashram’s kitchen serving with love.',
  },
};

/** The words while the campaign runs (`true`), or while it doesn't: no section of it, no slide. */
export function wordsOf(winter = true) {
  if (winter) return words;
  const { winter: _, hero, ...rest } = words;
  return { ...rest, hero: { ...hero, slides: hero.slides.filter(({ key }) => key !== 'winter') } };
}
