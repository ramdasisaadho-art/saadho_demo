/* The Panchakshari Naad Sadhana, in the shape the CMS will send (ProgramContent).
   Copy from ref/PNS_1.1 Updated.docx. */
import { GOLD_ICONS, PAINTED_ICONS, PAINTINGS, PHOTOS } from '../../assets.js';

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
 * @property {{ text: string, note?: string, cta?: ProgramCta, after?: string,
 *              painting?: { src: string, alt?: string, width?: number, height?: number },
 *              mark?: 'dot' | 'drop' | 'flame',
 *              days?: number, deadline?: { on: string, label: string },
 *              photo?: { src: string, alt: string, position?: string, focus?: string } }} closing
 *   the page's last word; after: a quiet line under the call (the deadline); painting: a painting set over it on
 *   its own paper, which fades into the page's (assets.js PAINTINGS; width and height, its size, hold its room
 *   while it loads; alt only if it says something the words don't); mark: a brush marker
 *   (icons/Ornament) set over it when there is no painting, the flame lit in a lamp's light
 *   (components/program/ProgramClosing); the closing's studies draw the marker. days: how many days the practice runs,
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
 * @property {string} [titleEm]  the title's last words, in the section's accent colour
 * @property {string | Array<string | { text: string, strong?: boolean }>} [lede]  the line that
 *   opens it, or a few, each on a line of its own; strong sets one in bold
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
 * @property {{ src: string, focus?: string }} [backdrop]  a painting the passage may be set
 *   over (decorative), its subject at its centre or at its focus ('50% 23%', x then y); a
 *   variant that has no place for one leaves it out
 *
 * @typedef {object} ListSection  needs one item at least
 * @property {'list'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {string} [intro]                          the line leading into the items
 * @property {Array<string | ListItem>} items          a plain string is { text }
 * @property {string | Array<string | { text: string, strong?: boolean }>} [outro]  a paragraph
 *   after them, or a few lines, as a prose's lede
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
 * @property {string} [painting]  a small painting (its src, assets.js PAINTED_ICONS) a design
 *   may draw in its emblem's place; decorative
 * @property {string} [gold]  its icon brushed in gold (its src, assets.js GOLD_ICONS), which a
 *   design may draw in its emblem's place; decorative
 *   Variants without a place for tag, name, emblem, painting or gold leave them out
 *
 * @typedef {object} MantraSection  needs one syllable at least
 * @property {'mantra'} kind
 * @property {string} id
 * @property {string} [eyebrow]
 * @property {string} title
 * @property {{ word: string, meaning: string }[]} [terms]  what its name means, word by word
 * @property {string | Array<string | { text: string, strong?: boolean }>} [intro]  or a few
 *   lines, as a prose's lede
 * @property {{ sound: string, element: string, meaning?: string, script?: string, emblem?: string, form?: string }[]} syllables
 *   meaning is what the element is in the reader ('What is solid in you…'), which the designs
 *   that let a syllable be chosen show under the figure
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
 * @property {string} [intro]  the line under the title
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
 * @property {string} [label]  what the designs that name its days say in their place ('Day 1'),
 *   where the dates are told elsewhere (the schedule)
 * @property {string} [duration]  how long it takes, where it has no days of its own ("30 minutes a day")
 * @property {'dot' | 'drop' | 'flame'} [mark]  the brush marker (icons/Ornament) that keys it
 *   to its days, wherever a design draws them: a step's days in clay, gold for the flame
 *   (a lamp: the designs light it)
 * @property {{ src: string, focus?: string }} [backdrop]  a painting the step may be set over,
 *   as a passage's backdrop; a design that sets the last step apart may set it there, its
 *   subject where the marker would be, and the others leave it out
 *
 * @typedef {object} ScheduleSession
 * @property {string} name
 * @property {string} [day]   which day of the sadhana it is ('Day 1'), which a design may set under its days
 * @property {string} [text]  what happens that day, which a design may set under the name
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
 * @property {{ label: string, href: string }} [localTime]  where to see this batch's times in the
 *   reader's own zone, in place of the section's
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
 * @property {ProgramCta} [cta]  the call under the table, which goes with it when the section is off
 * @property {string} [note]  a quiet line under the call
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
const cta = { label: 'Join the 21 Day Sankalp', href: '#/programs/panchakshari/register' };
// Where the reader's own time is worked out: the Hindi batch's first session on a world clock
// (the English batch has none yet)
const LOCAL_TIME = 'https://www.timeanddate.com/worldclock/fixedtime.html?p1=176&ah=1&am=30';
const LOCAL_TIME_HREF_HINDI = `${LOCAL_TIME}&msg=Panchakshari+Naad+Sadhana+Hindi+Batch&iso=20270213T0630`;
// The two Sundays of the sadhana with the Sangha, for both batches
const SUNDAYS = ['2027-02-21', '2027-02-28'];
const EMAIL = 'programs@saadho.org';

/** @type {ProgramContent} */
export const panchakshari = {
  hero: {
    // The face and folded hands on the right, clear of the words on the left and at the foot
    photo: { ...PHOTOS.receiving, position: '50% 30%', positionNarrow: '56% 30%' },
    title: 'Panchakshari Naad Sadhana',
    lede: 'Twenty-one days with the sacred sound of Om Namah Shivaya, to invoke the Shiva within and prepare yourself to receive his grace on the Great Night.',
  },
  cta,
  // The section navigator under the header is off: the page is short enough to read through.
  // (true brings it back, with the sections' own `navLabel`s)
  sectionNav: false,
  factsLabel: 'The sadhana at a glance',
  // Prototype: draft copy, pending editorial approval. Short values, so each holds one line in
  // the phone's two columns
  facts: [
    { label: 'Dates', value: '13 Feb – 5 Mar 2027', sub: '21 days before MahaShivRatri' },
    { label: 'Initiation', value: 'Initiation', sub: 'Sat, 13 February 2027' },
    { label: 'The Sankalpa', value: 'The Sankalpa', sub: '21 days · Online' },
    { label: 'Culmination', value: 'Culmination', sub: 'Fri, 5 March 2027' },
    { label: 'Registration', value: 'Until 10 February', sub: 'Registration open' },
  ],
  sections: [
    {
      kind: 'prose',
      id: 'invitation',
      // Prototype: pending editorial approval. The section navigator's short name, here and
      // in each section below
      navLabel: 'The invitation',
      eyebrow: 'Why this Sadhana',
      title: 'The grace pours on the Great Night.',
      titleEm: 'How much we receive depends on how prepared we are.',
      lede: 'On Mahashivratri, the Grace of Shiva flows for everyone. How much we receive depends on how prepared we are.',
      body: [
        'This twenty-one-day Sankalpa with the sacred sound of Shiva works on the five elements within you, so that on the Great Night you can receive his grace fully.',
        'It is open to every seeker, whether at the Ashram or at home.',
      ],
      quote: {
        text: 'The Purpose of every incarnation is to awaken the Shivattva within.',
        name: 'Gurudev',
      },
      // Prototype: a stand-in until this sadhana's own emblem is drawn (the diya, an invitation
      // kept lit)
      emblem: 'isht',
      // Prototype: pending editorial approval. Gurudev speaking with his eyes closed, for the
      // designs that open the passage with a photograph (ProseFolio, ?prose=folio)
      photo: { ...PHOTOS.listening },
      // Prototype: a Shivalinga glowing in the dark, for the design that sets the passage over
      // a painting (ProseShrine, ?prose=shrine)
      backdrop: { ...PAINTINGS.lingaGlow },
    },
    {
      kind: 'mantra',
      id: 'mantra',
      navLabel: 'The mantra',
      eyebrow: 'The Panchakshari Mantra',
      title: 'Om Namah Shivaya',
      terms: [
        { word: 'Panch', meaning: 'five' },
        { word: 'Akshar', meaning: 'syllable' },
      ],
      intro: 'Panchakshari means "of five syllables". Na · Ma · Shi · Va · Ya are the five elements of which you are made.',
      // No emblems yet: the brush emblems for the elements are drawn later.
      // Prototype: pending editorial approval. Each syllable's Devanagari, and Om's; and each
      // element's form (as the tattva yantras draw them), for the designs that draw them
      syllables: [
        { sound: 'Na', element: 'Earth', meaning: 'What is solid in you: the body, its weight, its steadiness.', script: 'न', form: 'square' },
        { sound: 'Ma', element: 'Water', meaning: 'What flows in you: feeling, emotion, the softness that lets life move.', script: 'म', form: 'crescent' },
        { sound: 'Shi', element: 'Fire', meaning: 'What transforms in you: will, digestion, the inner flame of tapas.', script: 'शि', form: 'triangle' },
        { sound: 'Va', element: 'Air', meaning: 'What moves in you: the breath, prana, the current of life.', script: 'वा', form: 'circle' },
        { sound: 'Ya', element: 'Ether', meaning: 'What holds everything in you: space, the silent ground of awareness.', script: 'य', form: 'egg' },
      ],
      om: {
        sound: 'Aum',
        script: 'ॐ',
        text: 'Om, the Pranava, is the primordial sound that contains all others.',
      },
      body: [
        'This is not merely a mantra to be repeated. It is an invitation to Shiva, a Naad to be received, entered into, and allowed to work within. Together, the five syllables become an invocation of Shiva Tattva, the presence of Shiva within you.',
      ],
    },
    {
      kind: 'list',
      id: 'what-opens',
      navLabel: 'What you receive',
      eyebrow: 'What You Receive',
      title: 'Six gifts of',
      titleEm: 'this sadhana',
      // Prototype: pending editorial approval. The section's emblem (the lotus, opening) and each
      // gift's emblem; each painting is the client's icon nearest to it, which the carousel's
      // study draws in the emblem's place (?list=painted), and each gold the same icon brushed in
      // gold, which the carousel on the teal ground draws (?list=gold)
      emblem: 'sadhana',
      items: [
        {
          text: 'Purifies the five elements within, preparing you to receive Shiva’s Grace.',
          name: 'Purification of the Five Elements',
          emblem: 'sangha',
          painting: PAINTED_ICONS.harmony,
          gold: GOLD_ICONS.harmony,
        },
        {
          text: 'Calms the nervous system and brings stability to the mind.',
          name: 'Deepening of Inner Peace',
          emblem: 'dhyan',
          painting: PAINTED_ICONS.innerPeace,
          gold: GOLD_ICONS.innerPeace,
        },
        {
          text: 'Deepens your connection with Shiva and allows devotion to blossom.',
          name: 'Awakening of Devotion',
          emblem: 'bhakti',
          painting: PAINTED_ICONS.devotion,
          gold: GOLD_ICONS.devotion,
        },
        {
          text: 'Reduces tamas and rajas while nurturing sattva within.',
          name: 'Dissolution of Karmic Layers',
          emblem: 'karma',
          painting: PAINTED_ICONS.releaseKarma,
          gold: GOLD_ICONS.releaseKarma,
        },
        {
          text: 'Settles mental chatter and brings greater clarity and intuition.',
          name: 'Expansion of Consciousness',
          emblem: 'isht',
          painting: PAINTED_ICONS.focus,
          gold: GOLD_ICONS.focus,
        },
        {
          text: 'Naturally reduces anger, fear, anxiety and inner restlessness.',
          name: 'Healing of Emotional Layers',
          emblem: 'gyan',
          painting: PAINTED_ICONS.restfulSleep,
          gold: GOLD_ICONS.restfulSleep,
        },
      ],
      outro: [
        { text: 'Its deepest gifts lie beyond words, unfolding within you as Shiva’s grace.', strong: true },
      ],
      cta,
    },
    {
      kind: 'steps',
      id: 'rhythm',
      navLabel: 'How it works',
      eyebrow: 'The 21-Day Sankalpa',
      title: 'Twenty-one days.',
      titleEm: 'Not one missed.',
      intro: 'Three weeks of daily sadhana, held together by four sessions in the presence of Gurudev.',
      // Prototype: pending editorial approval. Each step is named by its label, not by dates, and
      // the last is the night band: MahaShivRatri
      steps: [
        {
          label: 'Day 1',
          title: 'Initiation',
          text: 'In the presence of Gurudev, you are initiated and take the Sankalpa.',
          mark: 'drop',
        },
        {
          label: 'Every day',
          title: 'The daily sadhana',
          text: 'A short daily practice in your own home, without a single break.',
          mark: 'dot',
        },
        {
          label: 'Two Sundays',
          title: 'Collective sadhana',
          text: 'The Sangha sits together and receives Gurudev’s guidance.',
          mark: 'dot',
        },
        {
          label: 'Day 21',
          title: 'Culmination',
          text: 'The Sankalpa culminates in the presence of Gurudev, on the eve of Mahashivratri.',
          mark: 'drop',
        },
        {
          label: 'MahaShivRatri',
          title: 'MahaShivRatri, the Night of Grace',
          text: 'You meet the Great Night silent, still and open. If you meditate deeply that night, you can feel a shift of energy, within you and around you, at each of its auspicious turning points.',
          mark: 'flame',
          // The tripundra in the night's mist (StepsVerses with figure="painting", ?steps=vibhuti)
          backdrop: { ...PAINTINGS.tripundraMist },
        },
      ],
    },
    {
      kind: 'schedule',
      id: 'schedule',
      navLabel: 'Dates & times',
      eyebrow: 'The schedule',
      title: 'Sadhana Schedule',
      zone: { offset: '+05:30', label: 'IST', yours: 'your time' },
      // Prototype: each batch's tag is draft, pending editorial approval: the hour it sits in
      // India, उषा (dawn: 6:30 AM is before sunrise through the 21 days) and सन्ध्या (dusk)
      batches: [
        {
          id: 'hindi',
          label: 'Hindi Batch',
          lang: 'hi',
          tag: 'उषा',
          localTime: { label: 'Check the time where you are', href: LOCAL_TIME_HREF_HINDI },
          sessions: [
            { name: 'The Initiation', day: 'Day 1', text: 'You are initiated into the sadhana and take the Sankalpa.', on: ['2027-02-13'], from: '06:30', to: '08:00' },
            { name: 'Collective Sadhana', day: 'Day 9 & Day 16', text: 'The Sangha meditates together and receives Gurudev’s guidance to deepen the sadhana.', on: SUNDAYS, from: '06:30', to: '07:30' },
            { name: 'The Culmination', day: 'Day 21', text: 'The Sankalpa culminates in the presence of Gurudev, on the eve of Mahashivratri.', on: ['2027-03-05'], from: '06:30', to: '08:00' },
          ],
        },
        {
          id: 'english',
          label: 'English Batch',
          lang: 'en',
          tag: 'सन्ध्या',
          sessions: [
            { name: 'The Initiation', day: 'Day 1', text: 'You are initiated into the sadhana and take the Sankalpa.', on: ['2027-02-13'], from: '18:30', to: '20:00' },
            { name: 'Collective Sadhana', day: 'Day 9 & Day 16', text: 'The Sangha meditates together and receives Gurudev’s guidance to deepen the sadhana.', on: SUNDAYS, from: '18:30', to: '19:30' },
            { name: 'The Culmination', day: 'Day 21', text: 'The Sankalpa culminates in the presence of Gurudev, on the eve of Mahashivratri.', on: ['2027-03-05'], from: '18:30', to: '20:00' },
          ],
        },
      ],
      notes: [
        {
          label: 'In a time zone where these times don’t work?',
          text: 'The Ashram keeps the recording of each session available for 24 hours after it ends. Please make sure you watch it within that window.',
        },
      ],
      cta,
      note: 'Registration is open until 10\u00a0February\u00a02027. The sadhana begins on 13\u00a0February\u00a02027.',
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
        { q: 'Do I need any experience in sadhana?', a: 'No experience or special preparation is needed.' },
        {
          q: 'How much time does it need?',
          a: '30 minutes every day, a collective sitting on two Sundays, and the initiation and culmination sessions with Gurudev.',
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
        { q: 'When do registrations close?', a: 'On 10 February 2027, three days before the sadhana begins.' },
        {
          q: 'What will I need?',
          a: 'A quiet corner where you can sit undisturbed for 30 minutes, good headphones, and your commitment to the 21 days.',
        },
        {
          q: 'Why are good headphones important?',
          a: 'This is a sound sadhana, and the quality of what you hear shapes the depth of the practice.',
        },
        { q: 'Are there any dietary restrictions?', a: 'No, there are none.' },
        { q: 'Will I be guided?', a: 'Yes. Once you receive the sadhana, you are guided in the practice.' },
        { q: 'When will I get the guided audio?', a: 'On Day 1, after your initiation with Gurudev.' },
        { q: 'What happens in the Collective Sadhana?', a: 'You meditate with the sangha and share your experiences.' },
        {
          q: 'What if I miss a day?',
          a: 'Gurudev’s guidance is to avoid breaking the rhythm, because continuity is what reprograms you from within. If you miss a day, begin again the next day.',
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
  // Prototype: draft copy, pending editorial approval. The page's last word, after the questions
  closing: {
    text: 'Make the sankalp.',
    note: '30 mins a day, for 21 days, and an open heart ready to receive Shiva’s grace & blessings on MahaShivRatri.',
    cta,
    after: 'Registration is open until 10\u00a0February\u00a02027. The sadhana begins on 13\u00a0February.',
    // A Shivalinga in watercolour over the page's last word
    painting: { ...PAINTINGS.lingaHalo },
    // The flame: the marker the closing's studies light (?closing=flame, mala, ticket, numeral, vow)
    mark: 'flame',
    // The 21 days as the mala's beads, and the count of days left to register (ClosingMala, ?closing=mala)
    days: 21,
    deadline: { on: '2027-02-10', label: 'Registration closes' },
  },
};
