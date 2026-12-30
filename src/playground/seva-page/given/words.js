/*
  Every word of the Seva page, by section, as the document has it (archive/docs/7. Seva_1.1 Updated.docx), typographic marks included.
  They are what the designs of the playground are drawn with. The site's page has its own, in content/pages/seva.mdx and content/site/roles.yaml.
  A page draws these and never writes a word of its own. Two slips of the document are mended: "on one at a time", "which of the old patterns appear".

    meta        title, description: for the head of the page
    hero        eyebrow, heading, line, button
    why         heading, text
    transforms  eyebrow, heading, intro, items [{ title, at, text }], playFrom, video
    sadhana     eyebrow, heading, text
    ways        eyebrow, heading, intro, items [{ title, gloss, text, link? }], button
    roles       eyebrow, heading, intro, filters, card, where, detail   (the roles themselves: roles.js)
    closing     heading, line, button

  A button is { label, to }: `to` is where it leads, '#roles' being the section of the roles (give that section id="roles").
  `title` of an item is its first words, which a design may set apart; they stand before `text` without a mark of their own: the
  document has a colon after the first and a full stop after the others. `gloss` is what the words of "Tan: through your physical effort." say.
*/
export const words = {
  meta: {
    title: 'Volunteer with Saadho | Seva with Gurudev Sri Anish',
    description: 'Volunteer with Saadho through seva, a selfless service that quietly transforms the one who serves. Explore open volunteer roles at the ashram, in your city or from home.',
  },

  hero: {
    eyebrow: 'Seva',
    heading: 'Volunteer with Saadho',
    line: 'Seva is your opportunity to serve selflessly. You do the work for others, and quietly, it deeply transforms you.',
    button: { label: 'Explore Volunteer Roles', to: '#roles' },
  },

  why: {
    heading: 'Why seva',
    text: 'Almost everything in life runs as a transaction, with some expectation of a return. In a job, you expect a salary. In relationships, you expect certain things from your loved ones. Seva gives you an opportunity to serve selflessly. Through seva, your heart opens to offer more. It dissolves the lower tendencies and allows you to be more giving selflessly. As this river of seva begins to flow, it gradually opens the ocean of your heart.',
  },

  transforms: {
    eyebrow: 'What unfolds within',
    heading: 'How seva transforms you',
    intro: 'Gurudev describes several ways seva transforms the one who serves:',
    items: [
      { title: 'A purifying heart', at: '5:49', text: 'When you act with no motive and ask for nothing, your mind and heart begin to purify.' },
      { title: 'The ego dissolves', at: '9:16', text: 'Almost everything we do is for our own gain. Seva is the only thing you do where the focus is not on I, me, myself. And slowly, it dissolves the ego, the sense of "I".' },
      { title: 'A sangha of friends', at: '11:30', text: 'Seva creates sangha. A sangha forms when a sacred tribe of seekers on the path, hold each other’s hand and contribute to the collective well-being and awakening of all.' },
      { title: 'The joy of giving', at: '13:50', text: 'A rose does not share its fragrance out of duty. Fragrance is its nature, and it simply overflows. In seva, your giving begins to flow in the same way, from a full heart. Giving like this fills you with joy.' },
      { title: 'Freedom from the karmic loop', at: '17:28', text: '"Every desire creates a karmic loop", says Gurudev. In seva, you act without wanting anything back, not even praise or recognition. This is nishkama karma, desireless action. When action is free of desire, the entanglement behind it falls away.' },
      { title: 'Come closer to your Guru', at: '8:02', text: 'Through seva, you become part of the work your Guru is doing for the world. You begin to feel close to your sadhana, your Guru and the Divine.' },
    ],
    // `at` of an item: the second of the video where Gurudev begins to speak of that point ('m:ss'), a DRAFT. Read from the talk's transcript
    // (content/transcripts), not listened to; its lines have no finer time than their beginning, so four are set a few seconds into a line, by guess.
    // `playFrom`: read aloud by the button that plays the video from there, a DRAFT ({time} is the item's `at`)
    playFrom: 'Play from {time}',
    // A talk of the site (content/talks): Video.jsx draws its film, `href` leads to its page
    video: { watch: 'Watch', title: 'How seva transforms the seeker', talk: 'how-seva-transforms-the-seeker', href: '/talks/how-seva-transforms-the-seeker' },
  },

  sadhana: {
    eyebrow: 'Before you begin',
    heading: 'Seva is sadhana, not a task',
    text: 'Seva is sadhana in action. Inner transformation begins through outward action. In Gurudev\'s words, seva is "a playground to work on your old self." When you serve, your old patterns come along too: the need for recognition, the wish to control, a little irritation or judgement. Seva gently shows you what is ready to change. Tasks keep the work moving, but your real focus is inner transformation. As you serve, notice which of the old patterns appear. Work on one at a time and return to seva with greater awareness.',
  },

  ways: {
    eyebrow: 'Tan, man, dhan',
    heading: 'Seva begins where you are',
    intro: 'There are three ways to offer seva. You can begin with any one:',
    items: [
      { title: 'Tan', gloss: 'through your physical effort', text: 'Serve at the ashram, at satsangs and retreats, at events in your city, or online.' },
      { title: 'Man', gloss: 'through your heart and skills', text: 'Offer your care and your talents, such as writing, design or technology, from wherever you are.' },
      { title: 'Dhan', gloss: 'through your monetary contribution', text: 'Support the work by sharing what you have.', link: { label: 'Offer Dāna', href: '/donate' } },
    ],
    button: { label: 'Explore Volunteer Roles', to: '#roles' },
  },

  roles: {
    eyebrow: 'Open seva',
    heading: 'Where Saadho needs you now',
    intro: 'Each role lists its time commitment, its location and whether it offers a stipend. Read through them, and apply for the one that calls to you.',
    filters: { all: 'All roles', departments: 'Departments' },
    // On a role's card; a role whose stipend is not known (roles.js) has neither tag
    card: { stipend: 'With stipend', free: 'Offered freely', button: 'Read More and Apply' },
    // Under the list of roles. All DRAFTS, from the directions (archive/docs/seva-design): `more` and `shown` for a list that shows its first nine
    // (`<MoreFoot words={words.roles} …/>`); `department` for a department's other roles ({department} is its name); `none` in the place of
    // the roles while there are none
    // Which department is Tan (through the body) and which Man (through heart and skills): DRAFTS, after the document's own words for each
    ways: { tan: ['Ashram Hospitality', 'Programs & Retreats'], man: ['Marketing & Communications', 'Talks & Translation', 'Technology'] },
    list: { more: 'Show more roles', shown: '{n} of {all}', department: 'All of {department}', none: 'Every role is filled for now, and we are grateful. When a new one opens, you will find it here.' },
    // Where a role is done (roles.js, `where`)
    where: { ashram: 'Ashram', city: 'City', home: 'From home' },
    // A role opened, in its order: its `intro`, its `does` under `role`, its `requirements`, then the button to the form.
    // "The role" is the document's; `requirements` is the owner's word where the document says "Experience"; `apply`, `close`, `before` and `next` are DRAFTS (`before` and `next` are only read aloud)
    detail: { role: 'The role', requirements: 'Requirements', apply: 'Apply', close: 'Close', before: 'Previous role', next: 'Next role' },
  },

  closing: {
    heading: 'Receive Seva as a Blessing',
    line: 'Every chance to serve is given to you by the Divine. Receive it with gratitude, and let your seva begin.',
    button: { label: 'Explore Volunteer Roles', to: '#roles' },
  },
};
