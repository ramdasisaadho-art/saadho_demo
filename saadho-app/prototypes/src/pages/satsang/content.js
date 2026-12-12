/* Copy for the Satsang page (non-live), from ref/Satsang 1.1.docx.
   Each section carries its own photo (and the steps their emblems), as the CMS will send them. */
import { PHOTOS } from '../../assets.js';

/*
  Minimal pass (11 Dec): eyebrows removed where they repeated the heading
  ("Invitation to Satsang", "The live Satsang", and "Beyond the words" for consistency),
  and buttons no longer repeat the heading above them ("Join on Sunday").
*/

export const hero = {
  photo: PHOTOS.satsangHero,
  title: 'Satsang with Gurudev',
  lede: 'For those with a question or a longing for presence—ready to leave borrowed noise and come home to their own truth.',
  // Date, time, language and format are shown by SatsangStrip along the bottom of the photo.
  join: 'Join on Sunday',
  joinLive: 'Join now',
  ask: 'Ask Gurudev',
};

export const intro = {
  title: 'Bring back who you really are',
  lede: 'Feeling stuck somewhere in life? You are in the right place.',
  body: [
    'What you call yourself is mostly impressions gathered since childhood: borrowed beliefs, borrowed dreams, borrowed ideas of what success should look like. They are not you.',
    'In Satsang, even a small glimpse of your own truth dissolves many of these layers. Slowly, you come back to your real self.',
  ],
  // Set apart from the body as the line that stays with you
  emphasis: 'Underneath, you are very pure.',
};

export const transmission = {
  photo: PHOTOS.transmission,
  title: 'Satsang is an energy transmission',
  quote:
    '“Satsang is not about content alone. If the vessel in you is ready, you receive the words that I speak. You receive the gaze through which I look at you. These are not just words. If your antennas can catch it, something is being transmitted from here. That is my whole objective.”',
  by: 'Gurudev Sri Anish',
  steps: [
    {
      n: '01',
      // The mind understanding: the drop shining over the waves, as understanding dawns
      emblem: 'gyan',
      title: 'Listening',
      text: 'Your mind listens to the words and understands them.',
    },
    {
      n: '02',
      // The open heart, and the drop rising out of it
      emblem: 'bhakti',
      title: 'Receiving the transmission',
      text: 'If your heart is open, filled with reverence and devotion, receiving happens. A silent transmission of consciousness energy (Chaitanya) reaches you, even across thousands of kilometres, even through a screen.',
    },
    {
      n: '03',
      // The fire of transformation: the lotus from the mud, a flame at its heart
      emblem: 'sadhana',
      title: 'Transformation',
      text: 'What you only listen to, you may forget. What you receive becomes part of you. It goes into your cellular system, and that is how transformation happens.',
    },
  ],
};

export const live = {
  photo: PHOTOS.liveSatsang,
  title: 'Live Satsangs',
  statement: 'Live Satsang is a high-intensity transmission process. The recording carries it too, more softly.',
  wishIntro: 'Through Satsang, it is Gurudev’s wish:',
  wishes: [
    'To simplify life and make it more joyful.',
    'To demystify spirituality, and make it real, accessible and experiential in everyday life.',
    'To help each of us live our utmost potential.',
  ],
};

export const everyone = {
  photo: PHOTOS.everyone,
  title: 'Satsang is for everyone',
  text: 'No prior spiritual background, special preparation, or age limit is required.',
  people: [
    'A student searching for direction',
    'A parent navigating the demands of life',
    'A professional seeking balance and fulfilment',
    'Someone working through relationships or life’s uncertainties',
    'A sadhak deepening their spiritual journey',
  ],
};

export const testimonials = {
  title: 'What people have felt, in Satsang',
  items: [
    {
      name: 'Swati Khullar',
      quote:
        'Every word touched something deep inside. I am beginning to see how much of what we say and do comes from the ego. Please keep guiding us to move beyond it and know our real self. Deep gratitude.',
    },
    {
      name: 'Payal Madan',
      // Set large, above the others (if none is featured, the first is)
      featured: true,
      quote:
        'There’s never been a question that you haven’t offered a new perspective to. It’s extremely humbling to hear you speak, like I literally feel you turn our souls inside out and give it a good shake.',
    },
    {
      name: 'Vivek',
      quote:
        'With folded hands, I offer my gratitude. A quiet shift is happening within me, like your grace unfolding. Less seeking, less restlessness, a little more allowing of what is.\nIt is your kripa working silently within me. I bow in thankfulness, and pray to remain receptive and available to your guidance.',
    },
    {
      name: 'Aparna',
      quote: 'Tears of joy and gratitude flowed with every word. We are so blessed to be in your presence and guidance.',
    },
    {
      name: 'Manisha',
      quote:
        'It felt like you spoke straight to my heart, bringing clarity and calm together. Grateful for the way you light our path so effortlessly.',
    },
    {
      name: 'Anjali Sachdeva',
      quote:
        'The Satsang felt so close to my own life that it made me look at my journey so far. I have picked up the sutras to weave into my life.',
    },
    {
      name: 'Harsha',
      quote:
        'Each time, Gurudev touches a chord. Only a realized Guru can share such deep truth so simply.\nPlease bless us to become ready. I bow at your lotus feet.',
    },
    {
      name: 'Sw Anand Vivek',
      quote:
        'Through these Satsangs, being compassionate and non-judgemental is slowly becoming natural, and my sadhana is deepening. Om Gurave Namah.',
    },
    {
      name: 'Parul',
      quote:
        'Thank you for helping me see beyond my limitations. Your tools and insights have changed how I see things. I feel blessed to be in your guidance.',
    },
  ],
};

export const join = {
  photo: PHOTOS.join,
  title: 'Join the Live Satsang with Gurudev',
  line: 'Every Sunday, 8:00 to 9:00 AM IST · Live · Online · Free',
  join: 'Join on Sunday',
  joinLive: 'Join now',
  ask: 'Ask Gurudev',
  note: 'The live link opens after 7:30 AM on Satsang Sundays.',
  // Beside a coming Sunday whose language isn't set yet (a 5th Sunday)
  noLanguage: 'Language to be shared',
};

export const register = {
  title: 'Satsang with Gurudev',
  intro: 'Weekly Satsang live links are shared on email and in the Saadho Satsang WhatsApp Community.',
};
