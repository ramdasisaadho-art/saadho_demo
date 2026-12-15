/* The 42 Day Panchakshari Naad Meditation, in the shape the CMS will send (ProgramContent).
   Copy from ref/PNS_1.1 Updated.docx. */
import { PHOTOS } from '../../assets.js';

/**
 * @typedef {object} ProgramCta
 * @property {string} label
 * @property {string} href
 *
 * @typedef {object} ProgramFact
 * @property {string} label  for screen readers: what the value is
 * @property {string} value
 * @property {string} [sub]  one quiet line under it
 *
 * @typedef {object} ProgramContent
 * @property {{ photo: { src: string, alt: string, position?: string, positionNarrow?: string },
 *              title: string, lede?: string }} hero
 *   photo.positionNarrow frames it for the stacked layout on phones and tablets
 * @property {ProgramCta} cta          the program's one call, in the hero and at the close
 * @property {string} factsLabel        what the hero's facts are about, for screen readers
 * @property {ProgramFact[]} facts      along the foot of the hero
 * @property {ProgramSection[]} sections  between the hero and the closing call, in order;
 *   each is drawn by the component its `kind` names (components/program/sections.js)
 * @property {{ text: string, note?: string, cta?: ProgramCta, mark?: 'dot' | 'drop' | 'flame',
 *              days?: number, deadline?: { on: string, label: string },
 *              photo?: { src: string, alt: string, position?: string, focus?: string } }} closing
 *   the page's last word; mark: a brush marker (icons/Ornament) set over it, the flame lit in
 *   a lamp's light (components/program/ProgramClosing). days: how many days the practice runs,
 *   which a design may string as a mala's beads around the mark; deadline: the last day to act
 *   (ISO date) and what happens then ('Registration closes'), which a design may follow with the
 *   days left ("in 37 days"); photo: what a design may set the call over. Prototype: these
 *   three are drawn only by the closing's studies (?closing=mala, ticket, numeral, vow)
 * @property {boolean | { join?: string, label?: string, showAll?: string, mark?: 'rules' | 'none' }} [sectionNav]
 *   the section navigator under the header once the hero has gone
 *   (components/nav/section/SectionNav): false turns it off, true or an object on; left out,
 *   a page of 4 sections or more has it. join: a short label ('Join') for the program's cta
 *   at its end; label / showAll: what it is and what its bar does, for screen readers
 *   (default 'On this page', 'Show all sections'); mark: the brush divider's halves either
 *   side of the current name ('rules', the default) or the name alone ('none').
 *   Prototype: ?sectionnav=0|1|join and ?navmark=rules|none override it
 *
 * RichText: inline text that may hold links,
 *   `string | Array<string | { text, href } | { text, section }>` (components/RichText.jsx):
 *   href leaves the page (mailto:, another page); section names a section of this page by its
 *   id, which the link scrolls to (one not on the page leaves its words plain)
 *
 * The sections. Each has a `kind`, an `id` (what a link, or the study switcher, scrolls to), an
 * optional `eyebrow` and a `title`, then the fields of its kind. Every component of a kind
 * takes exactly these fields as props (without `kind`). An optional `navLabel` names the
 * section in the section navigator, in a word or two ('Schedule'); without one it is named
 * by its title, which the navigator shortens with an ellipsis where it must.
 *
 * @typedef {object} ProseSection  an opening or a passage; needs a title and one of lede, quote, body
 * @property {'prose'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {string} [lede]                          the line that opens it
 * @property {{ text: string, name: string }} [quote]  someone's words
 * @property {string[]} [body]                         paragraphs
 * @property {string} [coda]                           the closing line
 * @property {string} [emblem]  a brush emblem (icons/Emblem) the passage may be drawn with;
 *   a variant that has no place for one leaves it out
 * @property {string} [invocation]  a short sacred line in Devanagari (a mantra, ॥ … ॥),
 *   set as ornament around the passage; a variant that has no place for one leaves it out
 * @property {{ src: string, alt: string, position?: string, positionNarrow?: string }} [photo]
 *   a photograph the passage may open with (position frames it; positionNarrow on phones);
 *   a variant that has no place for one leaves it out
 *
 * @typedef {object} ListSection  needs one item at least
 * @property {'list'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {string} [intro]                          the line leading into the items
 * @property {Array<string | ListItem>} items          a plain string is { text }
 * @property {string} [outro]                          a paragraph after them
 * @property {ProgramCta} [cta]
 * @property {string} [emblem]  a brush emblem (icons/Emblem) the list may be drawn with;
 *   a variant that has no place for one leaves it out
 *
 * @typedef {object} ListItem  normalized, every item is one of these
 * @property {string} text
 * @property {string} [tag]     a short word in Devanagari naming it (शान्ति), set as ornament
 * @property {string} [name]    a word or two naming it in the page's language ('Peace'), which
 *   a design that shows one experience at a time may set as its heading
 * @property {string} [emblem]  a brush emblem (icons/Emblem) to draw with it
 *   Variants without a place for tag, name or emblem leave them out
 *
 * @typedef {object} MantraSection  needs one syllable at least
 * @property {'mantra'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {{ word: string, meaning: string }[]} [terms]  what its name means, word by word
 * @property {string} [intro]
 * @property {{ sound: string, element: string, script?: string, emblem?: string, form?: string }[]} syllables
 *   script is the syllable in Devanagari (शि), which the designs that have a place for it set
 *   as the figure, with the sound under it; emblem names a brush emblem (icons/Emblem) to
 *   draw with it, in the place a design keeps for one; none are drawn yet; form names its
 *   element's form as the yantras draw it (mantra/TattvaForm: square, crescent, triangle,
 *   circle, egg), which the designs that draw the elements set with it, in its colour
 * @property {string} [bridge]                         the line that joins the syllables to what follows
 * @property {{ sound: string, text: string, script?: string }} [om]  script: ॐ
 * @property {string[]} [body]
 *
 * @typedef {object} StepsSection  needs one step at least
 * @property {'steps'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {StepsStep[]} steps
 * @property {{ start: string, days: number }} [span]  the days the steps run over: the first
 *   (ISO date) and how many; the designs that draw the days (a calendar, a path's dates) need
 *   it, the others leave it out
 * @property {ProgramCta} [cta]
 * @property {string} [note]
 *
 * @typedef {object} StepsStep
 * @property {string} title
 * @property {string} text
 * @property {string[]} [on]  the days it falls on (ISO dates), in the span or the week after
 *   it; a step without them runs through the whole span (a daily practice)
 * @property {'dot' | 'drop' | 'flame'} [mark]  the brush marker (icons/Ornament) that keys it
 *   to its days, wherever a design draws them: a step's days in clay, gold for the flame
 *   (a lamp: the designs light it)
 *
 * @typedef {object} ScheduleSession
 * @property {string} name
 * @property {string[]} on   ISO dates (YYYY-MM-DD), calendar days in the program's zone
 * @property {string} from   24-hour time, HH:MM, in the program's zone
 * @property {string} [to]   left out, the session simply begins at `from`
 *
 * @typedef {object} ScheduleBatch
 * @property {string} id
 * @property {string} label
 * @property {string} [lang]  the language it is held in ('hi'): a viewer whose browser speaks it
 *   is shown it first
 * @property {string} [tag]   a word in Devanagari for it, which a design may set as its ornament
 * @property {ScheduleSession[]} sessions
 *
 * @typedef {object} ScheduleSection  needs one batch with one session at least
 * @property {'schedule'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {string} [summary]
 * @property {{ offset: string, label: string, yours?: string }} zone  the zone every time is in
 *   (offset: '+05:30'), its name, and what the viewer's own time is called beside it ('your time')
 * @property {ScheduleBatch[]} batches
 * @property {string} [batchesLabel]  what the choice between batches is called, for screen readers ('Batches')
 * @property {{ label: string, href: string }} [localTime]  where to see the times in the reader's own zone
 * @property {{ label: string, text: string }[]} [notes]
 *
 * @typedef {object} FaqSection  needs one question with its answer at least
 * @property {'faq'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {{ q: string, a: RichText }[]} items
 * @property {string} [showAll]  what a design's control that shows every answer at once says
 *   ('Show all answers'; FaqDialogueFold)
 * @property {string} [hideAll]  what it says once every answer is shown ('Hide all answers')
 *
 * @typedef {ProseSection | ListSection | MantraSection | StepsSection | ScheduleSection | FaqSection} ProgramSection
 */

// Prototype: the registration flow comes later; this address has no page yet
const cta = { label: 'Join the 42 Day Sankalp', href: '#/programs/panchakshari/register' };
// Prototype: where the reader's own time is worked out has no page yet
const LOCAL_TIME_HREF = '#/programs/panchakshari/local-time';
// The five Sundays of the sadhana, for both batches
const SUNDAYS = ['2027-01-31', '2027-02-07', '2027-02-14', '2027-02-21', '2027-02-28'];
const EMAIL = 'programs@saadho.org';

/** @type {ProgramContent} */
export const panchakshari = {
  hero: {
    // The face and folded hands on the right, clear of the words on the left and at the foot
    photo: { ...PHOTOS.receiving, position: '50% 30%', positionNarrow: '56% 30%' },
    title: '42 Day Panchakshari Naad Meditation',
    lede: 'An invitation to Shiva. 30 minutes of Naad meditation each day, preparing your inner self to receive Shiva’s grace on Mahashivratri.',
  },
  cta,
  factsLabel: 'The sadhana at a glance',
  // Prototype: draft copy, pending editorial approval. Short values, so each holds one line in
  // the phone's two columns
  facts: [
    { label: 'Dates', value: '23 Jan – 5 Mar 2027', sub: '42 days before Mahashivratri' },
    { label: 'Daily practice', value: '30 minutes a day', sub: 'Gurudev’s guided audio' },
    { label: 'Where', value: 'Online, worldwide', sub: 'Hindi and English batches' },
    { label: 'Registration', value: 'Until 20 January', sub: 'Registration open' },
  ],
  sections: [
    {
      kind: 'prose',
      id: 'invitation',
      // Prototype: pending editorial approval. The section navigator's short name, here and
      // in each section below
      navLabel: 'The invitation',
      eyebrow: 'The inner bhava',
      title: 'This Meditation is an Invitation',
      lede: 'Mahashivratri is the night of the union of Shiva and Shakti.',
      quote: {
        text: 'This union of Shiva and Shakti is already there inside all of us.',
        name: 'Gurudev',
      },
      body: [
        'During the 42 days meditation, we are not insisting on anything or asking anything from Shiva. We are just inviting the grace of Shiva. We are making ourselves ready and available with an open heart to receive his blessings on MahaShivratri',
      ],
      coda: 'It is the mind’s constant chatter that makes us feel out of balance.',
      // Prototype: a stand-in until this sadhana's own emblem is drawn (the diya, an invitation
      // kept lit)
      emblem: 'isht',
      // Prototype: pending editorial approval. The Panchakshari mantra itself
      invocation: '॥ ॐ नमः शिवाय ॥',
      // Prototype: pending editorial approval. Gurudev speaking with his eyes closed, for the
      // designs that open the passage with a photograph (ProseFolio, ?prose=folio)
      photo: { ...PHOTOS.listening },
    },
    {
      kind: 'list',
      id: 'what-opens',
      navLabel: 'What you may notice',
      eyebrow: 'Along the way',
      title: 'What may open up in you',
      intro: 'Day by day, as the naad of Shiva works within, many sadhaks notice:',
      // Prototype: pending editorial approval. The section's emblem (the lotus, opening) and each
      // experience's word, name and emblem
      emblem: 'sadhana',
      items: [
        {
          text: 'A deep peace that stays within you long after the thirty minutes, in your words, your work and your relationships.',
          tag: 'शान्ति',
          name: 'Peace',
          emblem: 'dhyan',
        },
        { text: 'Scattered thoughts and energies gather into a calm focus', tag: 'एकाग्रता', name: 'Focus', emblem: 'isht' },
        { text: 'Harmony even at the level of the brain, as its many parts come together', tag: 'सामंजस्य', name: 'Harmony', emblem: 'sangha' },
        { text: 'Old layers of karma and emotional weight begin to dissolve', tag: 'कर्म', name: 'Release', emblem: 'karma' },
        { text: 'The heart’s expansion and devotion to Guru and Shiva growing on its own', tag: 'भक्ति', name: 'Devotion', emblem: 'bhakti' },
        { text: 'A shift towards lighter, fresher, satvik (pure and nourishing) food', tag: 'सात्विक', name: 'Lighter food', emblem: 'seva' },
        { text: 'Sleep that feels more restful', tag: 'विश्राम', name: 'Rest', emblem: 'gyan' },
      ],
      outro:
        "Much of what the Naad does, happens quietly, beyond what you can notice. Its deepest gifts lie beyond words, unfolding within you as Shiva's grace. Now it is your turn to receive them.",
      cta,
    },
    {
      kind: 'mantra',
      id: 'mantra',
      navLabel: 'The mantra',
      eyebrow: 'The sadhana',
      title: 'Five syllables, one sacred sound of Shiva',
      terms: [
        { word: 'Panch', meaning: 'five' },
        { word: 'Akshar', meaning: 'syllable' },
        { word: 'Naad', meaning: 'sound' },
      ],
      intro:
        'The five syllables, Na Ma Shi Va Ya, form one of the most profound mantras of Shiva. It is also the mantra of the five elements within us.',
      // No emblems yet: the brush emblems for the elements are drawn later.
      // Prototype: pending editorial approval. Each syllable's Devanagari, and Om's; and each
      // element's form (as the tattva yantras draw them), for the designs that draw them
      syllables: [
        { sound: 'Na', element: 'Earth', script: 'न', form: 'square' },
        { sound: 'Ma', element: 'Water', script: 'म', form: 'crescent' },
        { sound: 'Shi', element: 'Fire', script: 'शि', form: 'triangle' },
        { sound: 'Va', element: 'Air', script: 'वा', form: 'circle' },
        { sound: 'Ya', element: 'Space', script: 'य', form: 'egg' },
      ],
      bridge: 'Each syllable touches one of the elements, and each element has its home in our body.',
      om: {
        sound: 'Aum',
        script: 'ॐ',
        text: 'Prefixed by Om, the Pranava and primordial sound, the mantra becomes an invocation of Shiva Tattva, the presence of Shiva within us.',
      },
      body: [
        'This is more than a mantra to repeat. It is a naad sadhana. Behind every mantra lies naad, the vibration of sound, which has a transformative effect on your consciousness. Here the sound of Shiva is received, entered into and allowed to work within, calming the waves of the mind and awakening devotion in the heart.',
      ],
    },
    {
      kind: 'steps',
      id: 'rhythm',
      navLabel: 'How it works',
      eyebrow: 'The rhythm',
      title: 'Thirty minutes, every day, for 42 days',
      // Prototype: pending editorial approval. The span and each step's days and mark. Day 1 is
      // Sat 23 January and Day 42 Fri 5 March, the completion with Gurudev in the schedule;
      // Mahashivratri is the night after, Sat 6 March 2027, which is "42 days before
      // Mahashivratri" counted from 23 January, as the note and the closing say
      span: { start: '2027-01-23', days: 42 },
      steps: [
        {
          title: 'Receive the Meditation',
          text: 'On Day 1, Gurudev initiates you into the Panchakshari Naad Meditation, and you receive his guided meditation audio.',
          on: ['2027-01-23'],
          mark: 'drop',
        },
        {
          title: 'Meditate daily',
          text: 'For 42 days, you meditate with the Panchakshari Naad of Shiva, using the guided audio.',
          mark: 'dot',
        },
        {
          title: 'Sit with the sangha every week',
          text: 'On five Sundays, you join the sangha online for a collective naad meditation.',
          on: SUNDAYS,
          mark: 'dot',
        },
        {
          title: 'Mahashivratri, the night of grace',
          text: 'You meet the Great Night silent, still and open. If you meditate deeply that night, you can feel a shift of energy, within you and around you, at each of its auspicious turning points.',
          on: ['2027-03-06'],
          mark: 'flame',
        },
      ],
      cta,
      note: 'Registration is open until 20 January 2027. The sadhana begins on 23 January 2027, 42 days before Mahashivratri.',
    },
    {
      kind: 'schedule',
      id: 'schedule',
      navLabel: 'Dates & times',
      eyebrow: 'The schedule',
      title: 'How it will happen',
      summary: '23 Jan – 5 Mar 2027 · Online · Open worldwide',
      zone: { offset: '+05:30', label: 'IST', yours: 'your time' },
      // Prototype: each batch's tag is draft, pending editorial approval: the hour it sits in
      // India, उषा (dawn: 6:30 AM is before sunrise through the 42 days) and सन्ध्या (dusk)
      batches: [
        {
          id: 'hindi',
          label: 'Hindi Batch',
          lang: 'hi',
          tag: 'उषा',
          sessions: [
            { name: 'Receive the meditation from Gurudev', on: ['2027-01-23'], from: '06:30', to: '08:00' },
            { name: 'Weekly collective naad meditation', on: SUNDAYS, from: '06:30', to: '07:30' },
            { name: 'Completion with Gurudev', on: ['2027-03-05'], from: '06:30', to: '08:00' },
          ],
        },
        {
          id: 'english',
          label: 'English Batch',
          lang: 'en',
          tag: 'सन्ध्या',
          sessions: [
            { name: 'Receive the sadhana from Gurudev', on: ['2027-01-23'], from: '18:30', to: '20:00' },
            { name: 'Weekly collective naad meditation', on: SUNDAYS, from: '18:30', to: '19:30' },
            { name: 'Completion with Gurudev', on: ['2027-03-05'], from: '18:30', to: '20:00' },
          ],
        },
      ],
      localTime: { label: 'Check the time where you are', href: LOCAL_TIME_HREF },
      notes: [
        { label: 'Weekly sessions', text: 'A collective practice of the Panchakshari Naad Meditation with the sangha.' },
        {
          label: 'Daily meditation, all 42 days',
          text: 'Gurudev’s guided Panchakshari Naad Meditation, as your individual practice every day until 5 March.',
        },
      ],
    },
    {
      kind: 'faq',
      id: 'faq',
      navLabel: 'FAQs',
      // Prototype: draft eyebrow and title, pending editorial approval
      eyebrow: 'Before you join',
      title: 'Frequently asked questions',
      items: [
        { q: 'Who can join?', a: 'Anyone aged 14 and above.' },
        { q: 'Do I need any experience in meditation?', a: 'No experience or special preparation is needed.' },
        {
          q: 'How much time does it need?',
          a: 'Thirty minutes every day, a collective sitting on five Sundays, and the opening and completion sessions with Gurudev.',
        },
        {
          q: 'Which languages is it available in?',
          a: 'There is a Hindi batch and an English batch. Choose the one you are comfortable with.',
        },
        {
          q: 'Where do I take part?',
          a: [
            'Online, from wherever you are. All timings are in IST. ',
            // Prototype: to the schedule above, which shows each time in the reader's own zone,
            // until the page this link stands for exists
            { text: 'Check the time where you are', section: 'schedule' },
            '.',
          ],
        },
        { q: 'When do registrations close?', a: 'On 20 January 2027, three days before the sadhana begins.' },
        {
          q: 'What will I need?',
          a: 'A quiet corner where you can sit undisturbed for 30 minutes, good headphones, and your commitment to the 42 days.',
        },
        {
          q: 'Why are good headphones important?',
          a: 'This is a sound sadhana, and the quality of what you hear shapes the depth of the practice.',
        },
        { q: 'Are there any dietary restrictions?', a: 'No, there are none.' },
        { q: 'Will I be guided?', a: 'Yes. Once you receive the sadhana, you are guided in the practice.' },
        { q: 'When will I get the guided audio?', a: 'On Day 1, after your initiation with Gurudev.' },
        { q: 'What happens in the weekly sessions?', a: 'You meditate with the sangha and share your experiences.' },
        {
          q: 'What if I miss a day?',
          a: 'Gurudev’s guidance is to avoid breaking the rhythm, because continuity is what reprograms you from within. If you miss a day, begin again the next day and keep going. Come ready to continue, even when the mind makes a fuss.',
        },
        {
          q: 'Is it safe to do alongside my other practices?',
          a: 'Yes. You can leave a gap of about 30 minutes between the practices.',
        },
        {
          q: 'What if I have more questions?',
          a: ['Write to us at ', { text: EMAIL, href: `mailto:${EMAIL}` }, '.'],
        },
      ],
    },
  ],
  closing: {
    text: 'Registration is open until 20 January 2027.',
    note: 'The sadhana begins on 23 January 2027, 42 days before Mahashivratri.',
    cta,
    // Prototype: pending editorial approval. The flame, lit over the page's last word
    mark: 'flame',
    // Prototype: pending editorial approval. The 42 days as the mala's beads, and the count of
    // days left to register (ClosingMala, ?closing=mala)
    days: 42,
    deadline: { on: '2027-01-20', label: 'Registration closes' },
    // Prototype: pending editorial approval. A vow being made, red thread tied to a tree, for the
    // call set over a photo (ClosingVow, ?closing=vow): framed on the hands and the face beside them
    photo: { ...PHOTOS.uncertain, position: '40% 42%', focus: '40% 38%' },
  },
};
