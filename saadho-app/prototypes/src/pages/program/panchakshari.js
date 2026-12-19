/* The 42 Day Panchakshari Naad Sadhana, in the shape the CMS will send (ProgramContent, programContent.js).
   Copy from ref/PNS_1.1 Updated.docx. */
import { GOLD_ICONS, PAINTED_ICONS, PAINTINGS, PHOTOS } from '../../assets.js';

/* The content's typedefs (ProgramContent and the sections') are in programContent.js. */

// Prototype: the registration flow comes later; this address has no page yet
const cta = { label: 'Join the 42 Day Sankalp', href: '#/programs/panchakshari/register' };
// Where the reader's own time is worked out: the Hindi batch's first session on a world clock
// (the English batch has none yet)
const LOCAL_TIME = 'https://www.timeanddate.com/worldclock/fixedtime.html?p1=176&ah=1&am=30';
const LOCAL_TIME_HREF_HINDI = `${LOCAL_TIME}&msg=Panchakshari+Naad+Sadhana+Hindi+Batch&iso=20270123T0630`;
// The five Sundays of the sadhana, for both batches
const SUNDAYS = ['2027-01-31', '2027-02-07', '2027-02-14', '2027-02-21', '2027-02-28'];
const EMAIL = 'programs@saadho.org';

/** @type {import('./programContent.js').ProgramContent} */
export const panchakshari = {
  hero: {
    // The face and folded hands on the right, clear of the words on the left and at the foot
    photo: { ...PHOTOS.receiving, position: '50% 30%', positionNarrow: '56% 30%' },
    title: '42 Day Panchakshari Naad Sadhana',
    lede: 'An inner preparation to receive Shiva’s grace and blessings on the great night of MahaShivRatri.',
  },
  cta,
  // The section navigator under the header is off: the page is short enough to read through.
  // (true brings it back, with the sections' own `navLabel`s)
  sectionNav: false,
  factsLabel: 'The sadhana at a glance',
  // Prototype: draft copy, pending editorial approval. Short values, so each holds one line in
  // the phone's two columns
  facts: [
    { label: 'Dates', value: '23 Jan – 5 Mar 2027', sub: '42 days before MahaShivRatri' },
    { label: 'Daily practice', value: '30 minutes a day', sub: 'Gurudev’s guided audio' },
    { label: 'Where', value: 'Online, worldwide', sub: 'In Hindi and English' },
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
      title: 'This Sadhana is an Invitation to Shiva',
      lede: [
        'During the 42-day sadhana, we are not insisting on anything or asking anything from Shiva.',
        { text: 'We are inviting the grace of Shiva.', strong: true },
        'We are making ourselves ready and available with an open heart to receive his blessings on MahaShivRatri.',
      ],
      quote: {
        text: 'MahaShivRatri is the night of the union of Shiva and Shakti. This union of Shiva and Shakti is already there inside all of us.',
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
      eyebrow: 'The sadhana',
      title: 'Panchakshari Naad, the sacred sound of Shiva',
      terms: [
        { word: 'Panch', meaning: 'five' },
        { word: 'Akshar', meaning: 'syllable' },
        { word: 'Naad', meaning: 'sound' },
      ],
      intro: [
        'The five syllables, Na Ma Shi Va Ya, form one of the most profound mantras of Shiva.',
        'Each syllable touches one of the elements, and each element has its home in our body.',
      ],
      // No emblems yet: the brush emblems for the elements are drawn later.
      // Prototype: pending editorial approval. Each syllable's Devanagari, and Om's; and each
      // element's form (as the tattva yantras draw them), for the designs that draw them
      syllables: [
        { sound: 'Na', element: 'Earth', script: 'न', form: 'square' },
        { sound: 'Ma', element: 'Water', script: 'मः', form: 'crescent' },
        { sound: 'Shi', element: 'Fire', script: 'शि', form: 'triangle' },
        { sound: 'Va', element: 'Air', script: 'वा', form: 'circle' },
        { sound: 'Ya', element: 'Space', script: 'य', form: 'egg' },
      ],
      om: {
        sound: 'Aum',
        script: 'ॐ',
        text: 'The mantra becomes an invocation of Shiva Tattva, the presence of Shiva within us.',
      },
      body: [
        'In this sadhana, the mantra is not merely repeated. Here the Naad, the sound of Shiva is received, entered into and allowed to work within, calming the waves of the mind and awakening devotion in the heart.',
      ],
    },
    {
      kind: 'list',
      id: 'what-opens',
      navLabel: 'What you may notice',
      eyebrow: 'Along the way',
      title: 'You Begin to Experience during Sadhana',
      // Prototype: pending editorial approval. The section's emblem (the lotus, opening) and each
      // experience's word, name and emblem; each painting is the client's icon for it, which the
      // carousel's study draws in the emblem's place (?list=painted), and each gold the client's
      // icon for it brushed in gold, which the carousel on the teal ground draws (?list=gold)
      emblem: 'sadhana',
      items: [
        {
          text: 'A deep peace that stays within you long after the 30 minutes.',
          tag: 'शान्ति',
          name: 'Inner Peace',
          emblem: 'dhyan',
          painting: PAINTED_ICONS.innerPeace,
          gold: GOLD_ICONS.innerPeace,
        },
        {
          text: 'Scattered thoughts and energies gather into a calm focus.',
          tag: 'एकाग्रता',
          name: 'Focus',
          emblem: 'isht',
          painting: PAINTED_ICONS.focus,
          gold: GOLD_ICONS.focus,
        },
        {
          text: 'A deep sense of harmony and oneness within.',
          tag: 'समरसता',
          name: 'Harmony & Alignment',
          emblem: 'sangha',
          painting: PAINTED_ICONS.harmony,
          gold: GOLD_ICONS.harmony,
        },
        {
          text: 'Old layers of karma and emotional weight begin to dissolve.',
          tag: 'कर्म-क्षय',
          name: 'Release Karmic Layers',
          emblem: 'karma',
          painting: PAINTED_ICONS.releaseKarma,
          gold: GOLD_ICONS.releaseKarma,
        },
        {
          text: 'The heart’s expansion and devotion to Guru and Shiva growing on its own.',
          tag: 'भक्ति',
          name: 'Devotion',
          emblem: 'bhakti',
          painting: PAINTED_ICONS.devotion,
          gold: GOLD_ICONS.devotion,
        },
        {
          text: 'A shift towards lighter, fresher, sattvic (pure and nourishing) food.',
          tag: 'सात्विक',
          name: 'Sattvic Foods',
          emblem: 'seva',
          painting: PAINTED_ICONS.sattvicFoods,
          gold: GOLD_ICONS.sattvicFoods,
        },
        {
          text: 'Sleep that is deep and restful.',
          tag: 'विश्राम',
          name: 'Restful Sleep',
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
      eyebrow: 'The rhythm',
      title: '42 Day Sadhana',
      // Prototype: pending editorial approval. The span and each step's days and mark. Day 1 is
      // Sat 23 January and Day 42 Fri 5 March, the completion with Gurudev in the schedule;
      // MahaShivRatri is the night after, Sat 6 March 2027, which is "42 days before
      // MahaShivRatri" counted from 23 January, as the schedule's note says
      span: { start: '2027-01-23', days: 42 },
      steps: [
        {
          label: 'Day 1',
          title: 'Receive the Sadhana',
          text: 'Gurudev initiates you into the Panchakshari Naad Sadhana, and you receive his guided sadhana audio.',
          on: ['2027-01-23'],
          mark: 'drop',
        },
        {
          label: 'Days 1 – 42',
          title: 'Sit in Sadhana Daily',
          text: 'For 42 days, 30 mins a day, you meditate with the Panchakshari Naad of Shiva, using the guided audio.',
          mark: 'dot',
        },
        {
          label: 'Five Sundays',
          title: 'Collective Sadhana with the Sangha',
          text: 'You join the sangha online for a collective naad sadhana.',
          on: SUNDAYS,
          mark: 'dot',
        },
        {
          label: 'Day 42',
          title: 'Completion with Gurudev',
          text: 'The Sadhana culminates with meditation and satsang with Gurudev.',
          on: ['2027-03-05'],
          mark: 'drop',
        },
        {
          label: 'MahaShivRatri',
          title: 'MahaShivRatri, the Night of Grace',
          text: 'You meet the Great Night silent, still and open. If you meditate deeply that night, you can feel a shift of energy, within you and around you, at each of its auspicious turning points.',
          on: ['2027-03-06'],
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
      // India, उषा (dawn: 6:30 AM is before sunrise through the 42 days) and सन्ध्या (dusk)
      batches: [
        {
          id: 'hindi',
          label: 'Hindi Batch',
          lang: 'hi',
          tag: 'उषा',
          localTime: { label: 'Check the time where you are', href: LOCAL_TIME_HREF_HINDI },
          sessions: [
            { name: 'Receive the sadhana from Gurudev', on: ['2027-01-23'], from: '06:30', to: '08:00' },
            { name: 'Collective Sadhana with the Sangha', on: SUNDAYS, from: '06:30', to: '07:30' },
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
            { name: 'Collective Sadhana with the Sangha', on: SUNDAYS, from: '18:30', to: '19:30' },
            { name: 'Completion with Gurudev', on: ['2027-03-05'], from: '18:30', to: '20:00' },
          ],
        },
      ],
      cta,
      note: 'Registration is open until 20\u00a0January\u00a02027. The sadhana begins on 23\u00a0January\u00a02027.',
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
          a: '30 minutes every day, a collective sitting on five Sundays, and the opening and completion sessions with Gurudev.',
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
    note: '30 mins a day, for 42 days, and an open heart ready to receive Shiva’s grace & blessings on MahaShivRatri.',
    cta,
    after: 'Registration is open until 20\u00a0January\u00a02027. The sadhana begins on 23\u00a0January.',
    // A Shivalinga in watercolour over the page's last word
    painting: { ...PAINTINGS.lingaHalo },
    // The flame: the marker the closing's studies light (?closing=flame, mala, ticket, numeral, vow)
    mark: 'flame',
    // The 42 days as the mala's beads, and the count of days left to register (ClosingMala, ?closing=mala)
    days: 42,
    deadline: { on: '2027-01-20', label: 'Registration closes' },
  },
};
