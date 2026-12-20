/* Mahashivratri 2027, The Great Night of Shiva, in the shape the CMS will send (ProgramContent,
   programContent.js). Copy from ref/Mahashivratri 2027.docx, verbatim apart from the typo
   "Panchaksahri"; each place keeps its own spelling of Mahashivratri / MahaShivRatri. */
import { PAINTINGS, PHOTOS } from '../../assets.js';
import { panchakshari } from './panchakshari.js';

// Prototype: the Form of Intent has no page yet
const cta = { label: 'Submit the Form of Intent', href: '#/programs/mahashivratri/intent' };
const EMAIL = 'programs@saadho.org';

/** @type {import('./programContent.js').ProgramContent} */
export const mahashivratri = {
  // The violet night after dusk (styles/theme.css, Page themes)
  theme: 'nightfall',
  hero: {
    // The Maha-abhishekam: Gurudev beside the kalash pouring onto the Shivalinga
    photo: { ...PHOTOS.abhishekam },
    title: 'Mahashivratri 2027',
    // The document's header and the poster set it under the title. No lede: the document has
    // no paragraph for the opening, so the title stands as a name
    byline: 'With Gurudev Sri Anish',
  },
  cta,
  // No page draws a section navigator now; kept for the archived one (src/archive/nav/section)
  sectionNav: false,
  factsLabel: 'The night at a glance',
  // The document's three: date and hours, venue, seats (the contribution has its own section).
  // Prototype: draft copy, pending editorial approval
  facts: [
    { label: 'Date and hours', value: '6 – 7 March 2027', sub: 'Saturday 6 PM to Sunday 6 AM' },
    { label: 'Venue', value: 'Saadho Ashram', sub: 'Dharamshala' },
    { label: 'Seats', value: 'Limited seats', sub: 'By application' },
  ],
  sections: [
    {
      kind: 'prose',
      design: 'shrine',
      id: 'why-this-night',
      navLabel: 'Why this night',
      eyebrow: 'Why this night',
      title: 'The Great Night of Shiva',
      quote: {
        text: [
          'Earth and all her inhabitants are blessed that Shiva has given us one great night, we call it MahaShivRatri, when Shiva becomes easily accessible to all.',
          'Though, His Ashirwad is upon us all the time and that only makes us conscious.',
          'But on this sacred night, He allows us to feel His presence, to have His Darshan and to experience the Anand of Satya much more easily.',
        ].join('\n'),
        name: 'Gurudev',
      },
      // After his words: the passage's body follows its voice (ProseLetter)
      body: [
        'At Saadho, we come together in the presence of Gurudev to immerse ourselves in the night-long invocation through Yajna, Kirtan, Satsang, Maha-abhishekam, Dhyan and Jaap, and receive the blessings of the Cosmic Shiva.',
      ],
      // The Shivalinga on this page's own violet night (ProseShrine)
      backdrop: { ...PAINTINGS.lingaGlowViolet },
    },
    {
      kind: 'flow',
      // The scenes, the dawn at their foot a sunrise the reader scrolls through
      design: 'scenes-rising',
      id: 'the-night',
      navLabel: 'The night',
      title: 'The Sacred Flow of the Night',
      intro: 'One night. One Sangha. In the presence of Gurudev and the Grace of Shiva.',
      // Each moment's painting, which the scenes design sets by its words, and the night's end,
      // which it runs its foot out through: ref/paintings/README.md,
      // the night's scenes
      moments: [
        {
          name: 'Maha-abhishekam',
          text: 'Participate in the sacred Maha-abhishekam of Shiva, offering your prayers and devotion and surrendering yourself at His feet.',
          backdrop: { ...PAINTINGS.nightFlowAbhishekam },
        },
        {
          name: 'Yagya in the Shiva Temple',
          text: 'Release what is no longer needed within you and receive the strength and blessings to go deeper within.',
          backdrop: { ...PAINTINGS.nightFlowYagya },
        },
        {
          name: 'Satsang with Gurudev',
          text: 'Be in the presence of Gurudev, receive His guidance and deepen your Sadhana.',
          backdrop: { ...PAINTINGS.nightFlowSatsang },
        },
        {
          name: 'Kirtan',
          text: 'Immerse yourself in the sacred chants and collective devotion. Let their vibrations awaken your heart.',
          backdrop: { ...PAINTINGS.nightFlowKirtan },
        },
        {
          name: 'Dhyan / Meditation',
          text: 'As the night deepens, turn inward in meditation. Rest in silence, deepen your awareness and experience the stillness within.',
          backdrop: { ...PAINTINGS.nightFlowDhyan },
        },
        {
          name: 'Maha-prasadam',
          text: 'Share the Maha-prasadam together as one Sangha, in gratitude, togetherness and devotion.',
          backdrop: { ...PAINTINGS.nightFlowPrasadam },
        },
        {
          // No scene of its own: its sunrise is in the daybreak below it
          name: 'Sacred Culmination at Sunrise',
          text: 'We conclude the night together in stillness, offering our gratitude and receiving the Grace of Shiva.',
        },
      ],
      // The sunrise and the night's end in one painting, painted wide so it lies low on a
      // laptop, dissolving into the poem's paper
      backdrop: { ...PAINTINGS.nightFlowDaybreakWide },
    },
    {
      kind: 'verse',
      design: 'prayer',
      id: 'in-the-grace-of-shiva',
      title: 'In the Grace of Shiva',
      lines: [
        'In the moonless night of Mahashivratri;',
        'When the silence is deep & longing profound;',
        'When the seekers are praying all around;',
        'You shine through the darkness and make us spellbound;',
        'From the earth to the sky, only you are found;',
        'Every moment, my heart cries to hear your sound;',
        'O Shiva, in your love, make me forever bound!',
      ],
      name: 'Gurudev Sri Anish',
      // The dawn the poem is set on, along its foot
      backdrop: { ...PAINTINGS.graceOfShivaDawnWide },
    },
    {
      kind: 'related',
      // The page's card is its photograph, its name and link on a pane of glass at its foot
      design: 'pane',
      id: 'inner-preparation',
      navLabel: 'Preparation',
      eyebrow: 'Inner Preparation',
      title: 'Prepare Yourself for Mahashivratri',
      lede: 'The Panchakshari Naad Sadhana, guided by Gurudev Sri Anish, is an essential part of preparing ourselves for the sacred night. It is mandatory for every sadhak participating in Mahashivratri at Saadho Ashram.',
      note: 'Mandatory for all participants',
      body: ['You will receive the Sadhana instructions once your participation is confirmed.'],
      // Prototype: the page this points to, taken from its content; the CMS would resolve the
      // reference to the program
      page: {
        title: panchakshari.hero.title,
        href: '#/programs/panchakshari',
        label: 'About the sadhana',
        text: panchakshari.facts[0].value,
        photo: panchakshari.hero.photo,
      },
    },
    {
      kind: 'process',
      // The steps as quiet columns on one stroke of the brush, the flame at the arrival
      design: 'line',
      id: 'registration',
      navLabel: 'How to apply',
      title: 'Registration & Participation Process',
      intro: 'Mahashivratri at Saadho is an intimate gathering. Participation is through an application and approval process.',
      steps: [
        {
          // Prototype: draft labels, pending editorial approval
          label: 'Step 1',
          title: 'Submit Your Intent',
          text: 'Fill in the Form of Intent to express your wish to participate in Mahashivratri at Saadho Ashram.',
        },
        {
          label: 'Step 2',
          title: 'Application Review',
          text: 'Your application will reach the Ashram and be reviewed by the Saadho team.',
        },
        {
          label: 'Step 3',
          title: 'Confirmation & Participation',
          text: 'If your application is approved, the Ashram team will get in touch with you and guide you through the remaining participation formalities.',
        },
      ],
    },
    {
      kind: 'contribution',
      // The terms as rows by a flame; the figure and the call on a pane of the page's night that
      // rides the screen's foot while they are read, then settles after them
      design: 'dock-night',
      id: 'contribution',
      title: 'Contribution',
      amounts: [{ label: 'Sadhaks in India', value: '₹13,000' }],
      lines: [
        'The MahaShivRatri contribution includes the Panchakshari Naad Sadhana contribution. You do not need to register separately for Panchakshari Naad Sadhana.',
        'As this is an intimate gathering, places are limited and will be offered in the order applications are received. Registrations will close once all places are filled.',
      ],
      cta,
      note: 'Submitting the Form of Intent does not confirm your participation. Participation is subject to approval by the Ashram.',
    },
    {
      kind: 'faq',
      design: 'ask-dark',
      id: 'faq',
      navLabel: 'FAQs',
      title: 'Frequently Asked Questions',
      items: [
        { q: 'Where will Mahashivratri with Gurudev take place?', a: 'At Saadho Ashram, Dharamshala, Himachal Pradesh.' },
        { q: 'What will the night include?', a: 'Maha-Abhishekam, Yagya in the Shiva Temple, Satsang with Gurudev, Kirtan, Dhyan, Maha-prasadam and the sacred culmination at sunrise.' },
        { q: 'Do I need to know how to chant or meditate?', a: 'No prior experience is required. The practices will be guided, and you can participate according to your capacity.' },
        { q: 'Can I come alone?', a: 'Yes. You are welcome to apply individually and be part of the Sangha.' },
        { q: 'Am I expected to stay the entire night?', a: 'We encourage everyone to be present from 6 PM until 6 AM to participate in the complete gathering.' },
        { q: 'Will food be served?', a: 'Prasadam will be shared during the gathering.' },
        { q: 'What should I bring?', a: 'Warm, comfortable clothing you can sit in through the night. March nights in Dharamshala can be cold, so dress in warm layers. Please bring your own water bottle.' },
        { q: 'Is there any preparation required?', a: 'Yes. The Panchakshari Naad Sadhana is mandatory for all MahaShivRatri participants. Its contribution is included in your MahaShivRatri contribution.' },
        { q: 'Are seats limited?', a: 'As this is an intimate gathering, places are limited and will be offered in the order applications are received. Registrations will close once all places are filled.' },
        {
          q: 'How do I apply to participate?',
          a: ['Begin by submitting the ', { text: 'Form of Intent', section: 'contribution' }, ' on this page. Your application will be reviewed by the Ashram. If approved, the team will contact you to complete the participation process.'],
        },
        { q: 'Who can I contact for queries?', a: ['Write to ', { text: EMAIL, href: `mailto:${EMAIL}` }, ' and the Saadho team will assist you.'] },
      ],
    },
  ],
  closing: {
    design: 'linga',
    text: 'An Invitation to the Night-long Invocation',
    note: 'Come with an open heart. Chant, meditate, pray, sit in silence and immerse yourself in the collective Sadhana to receive the blessings of the Cosmic Shiva in the presence of Gurudev.',
    cta,
    // A Shivalinga in watercolour over the page's last word, as on Panchakshari
    painting: { ...PAINTINGS.lingaHalo },
    mark: 'flame',
    quote: { text: 'The purpose of every incarnation is to awaken the Shivattva within.', name: 'Gurudev Sri Anish' },
  },
};
