/*
  The open roles. A role is

    key         its name in an address: 'digital-media-lead'
    title       what it is called
    department  the group it is in: the filter "Departments" lists them
    line        one line on what one will do
    stipend     true: with a stipend;  false: offered freely;  left out: not known (no tag)
    time        hours a week, or a set period: 'Full time', '5 hours a week', '10 days in March 2027'
    where       'ashram' | 'city' | 'home' (words.roles.where says each in words)
    place       the town, or 'Online': 'Dharamshala, Himachal Pradesh'
    intro       one or two warm sentences that open the role, before its points
    does        what it is about, as points
    requirements  what one needs, as a list: from one to eight
    sample      true: made up to try the page with. Only the Digital Media Lead is the document's own

  ROLES is nine of them; ONE the real one alone; manyRoles(n) makes n by repeating them with other times, and for those in a city or online other places, as a page must
  hold once there are many. No sample is real: before the page goes out they are replaced by what Saadho needs.
*/

export const DIGITAL_MEDIA_LEAD = {
  key: 'digital-media-lead',
  title: 'Digital Media Lead',
  department: 'Marketing & Communications',
  line: 'Lead and drive the Saadho Digital Media division',
  time: 'Full time',
  where: 'ashram',
  place: 'Dharamshala, Himachal Pradesh',
  // Draft: the document has no intro; this says only what it says of the role
  intro: 'Saadho is looking for someone to lead its digital media, working on site in Dharamshala. It is a full-time opening, and the joining is immediate.',
  does: [
    'Lead and drive the Saadho Digital Media division',
    'Own the content and execution strategy',
    'Oversee the YouTube, social media and WhatsApp channels',
    'Full-time opening · Immediate joining',
  ],
  requirements: ['A minimum of 4 years in digital marketing, with the ability to handle the full digital stack independently.'],
};

const SAMPLES = [
  {
    key: 'kitchen-seva',
    title: 'Kitchen Seva Volunteer',
    department: 'Ashram Hospitality',
    line: 'Help prepare simple meals for the seekers who come to the ashram.',
    stipend: false,
    time: '4 hours a day for 2 weeks',
    where: 'ashram',
    place: 'Dharamshala, Himachal Pradesh',
    intro: 'The kitchen is the heart of the ashram. Here you serve in the simplest way, with food and with your hands.',
    does: ['Wash, chop and cook with the kitchen team', 'Serve meals to everyone at the ashram', 'Keep the kitchen clean and quiet'],
    requirements: ['No cooking experience is needed', 'Able to stand and work for several hours', 'Comfortable working in a team'],
  },
  {
    key: 'guest-welcome',
    title: 'Guest Welcome Host',
    department: 'Ashram Hospitality',
    line: 'Be the first warm face a new seeker meets at the ashram.',
    stipend: true,
    time: 'During retreat weeks, for 3 months',
    where: 'ashram',
    place: 'Dharamshala, Himachal Pradesh',
    intro: 'Many seekers arrive tired and a little unsure. A kind word at the door changes how their stay begins.',
    does: ['Receive guests and show them to their rooms', 'Answer their questions about the day', 'Tell the team what a guest needs', 'Be available in the evenings'],
    requirements: [
      'Good Hindi and English',
      'A patient and friendly way with people',
      'Able to stay at the ashram for the full 3 months',
      'Earlier time at the ashram, if you can',
      'Available in the evenings',
      'Able to climb the ashram’s paths with a guest’s bag',
      'Calm when things are busy',
      'A phone for the team’s messages',
    ],
  },
  {
    key: 'transcript-translator',
    title: 'Transcript Translator, Hindi to English',
    department: 'Talks & Translation',
    line: 'Turn Gurudev’s Hindi talks into clear English, so more seekers can read them.',
    stipend: false,
    time: '5 hours a week',
    where: 'home',
    place: 'Online, from anywhere',
    intro: 'Gurudev’s talks reach those who speak Hindi first. Your words let them reach everyone else.',
    does: ['Read a talk’s Hindi transcript and write it in English', 'Keep Gurudev’s words and feeling as they are', 'Check your work against the video'],
    requirements: [
      'Fluent Hindi and English',
      'A quiet place to work',
      'Care for the meaning, not only the words',
      'Writing or translating before is a gift, though not needed',
    ],
  },
  {
    key: 'gardener',
    title: 'Gardener',
    department: 'Ashram Hospitality',
    line: 'Care for the ashram’s gardens and paths.',
    time: 'Mornings, 3 hours a day',
    where: 'ashram',
    place: 'Dharamshala, Himachal Pradesh',
    intro: 'Before the day begins, the garden is already awake. This seva keeps it so.',
    does: ['Water, weed and plant with the garden team', 'Keep the paths clean', 'Bring in flowers for the sadhana hall'],
    requirements: ['No gardening experience is needed', 'Happy to begin before sunrise'],
  },
  {
    key: 'sangha-event-coordinator',
    title: 'Satsang and Retreat Event Coordinator for Saadho Sangha Gatherings in Your City',
    department: 'Programs & Retreats',
    line: 'Bring the sangha of your city together for satsangs and small retreats, from the first call to the last chair put away.',
    stipend: false,
    time: '6 hours a week, ongoing',
    where: 'city',
    place: 'Delhi NCR',
    intro: 'Every city has seekers who wish to sit together. You can be the one who makes the room, the day and the welcome ready for them.',
    does: [
      'Find a quiet hall and book it',
      'Tell the sangha of your city when and where',
      'Welcome everyone who comes, new and old',
      'Set up the hall before each satsang, and close it after',
      'Write to the ashram team after each event, with a few photographs',
    ],
    requirements: [
      'Some earlier time organising people or events, in any setting',
      'A calm way with people',
      'Able to commit 6 hours every week, for a year or more',
      'Living in or near Delhi NCR',
      'Able to visit a hall and speak with its owner',
      'A laptop or a phone with email and WhatsApp',
      'Having taken part in a Saadho satsang or sadhana',
      'Willing to follow the ashram team’s guidance for each event',
    ],
  },
  {
    key: 'web-developer',
    title: 'Web Developer',
    department: 'Technology',
    line: 'Help build and keep Saadho’s website, which many seekers visit every day.',
    stipend: true,
    time: '20 hours a week, for 6 months',
    where: 'home',
    place: 'Online, from anywhere',
    intro: 'The website is how many seekers meet Saadho first. Help keep it clear, quick and quiet.',
    does: ['Build new pages with the design team', 'Make the site quick and easy to read on a phone', 'Fix what is broken, and say what you did'],
    requirements: ['At least 2 years of building websites with React or a similar tool', 'Care for small details', 'Able to work with a design team and share your progress each week'],
  },
  {
    key: 'retreat-photographer',
    title: 'Retreat Photographer',
    department: 'Marketing & Communications',
    line: 'Photograph the days of a retreat, quietly and with respect.',
    stipend: true,
    time: '10 days in March 2027',
    where: 'ashram',
    place: 'Dharamshala, Himachal Pradesh',
    intro: 'A retreat passes in a few days, and the photographs stay. You are asked to see it with respect.',
    does: ['Photograph satsangs, sadhana and daily life at the ashram', 'Choose and edit the best pictures each evening', 'Hand them to the media team with a name for each'],
    requirements: [
      'A portfolio of events or documentary work',
      'Your own camera and lenses',
      'Able to be at the ashram for all 10 days',
      'Quiet and unnoticed in the sadhana hall',
    ],
  },
  {
    key: 'sangha-host',
    title: 'Local Sangha Host',
    department: 'Programs & Retreats',
    line: 'Open your home once in a while to seekers of your city, for a small satsang.',
    stipend: false,
    time: '2 evenings a month',
    where: 'city',
    place: 'Bengaluru',
    intro: 'A satsang needs very little: a room, a talk and a few people who wish to listen. Your home can be that room.',
    does: ['Open your home for a satsang and a shared meal', 'Play Gurudev’s talk, and sit together after', 'Stay in touch with the seekers who come'],
    requirements: ['A home with room for 10 to 15 people', 'A warm welcome', 'Living in or near Bengaluru'],
  },
].map((role) => ({ ...role, sample: true }));

/** The nine: the real one, then the samples. */
export const ROLES = [DIGITAL_MEDIA_LEAD, ...SAMPLES];

/** The real one alone. */
export const ONE_ROLE = [DIGITAL_MEDIA_LEAD];

const PLACES = {
  ashram: ['Dharamshala, Himachal Pradesh'],
  city: ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Chennai', 'Kolkata'],
  home: ['Online, from anywhere', 'Online, in India', 'Online, in the evenings (India time)'],
};
const TIMES = ['3 hours a week', '5 hours a week', '8 hours a week', 'Weekends only', '2 weeks in June', '10 days in March 2027', '3 months, 10 hours a week', 'Full time, 6 months'];

/** n roles: ROLES again and again, each time with another place and time, and a number in its key. */
export function manyRoles(n = 40) {
  return Array.from({ length: n }, (_, i) => {
    const role = ROLES[i % ROLES.length];
    const round = Math.floor(i / ROLES.length);
    if (!round) return role;
    const places = PLACES[role.where];
    return { ...role, key: `${role.key}-${round + 1}`, sample: true, place: places[(i + round) % places.length], time: TIMES[(i * 3 + round) % TIMES.length] };
  });
}
