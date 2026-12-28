/*
  DRAFTS, for this piece alone: nobody has approved these words, and none of them is in content/. Written from the articles' own texts.
  What stands in `begins` and `quote` is Gurudev's, word for word; the rest is ours.
    question, begins      what the article answers, and how the answer begins
    quote                 one sentence of Gurudev’s
    see                   three things one will understand, the first the one that draws
    whom, when, stays     whom it is for, a good moment to read it, what one takes along
*/
const DRAFTS = {
  'pitra-moksha-amavasya-how-life-is-a-continuum': {
    question: 'Can we still thank those who are gone, and ask their forgiveness?',
    begins: 'Even after the physical body has perished, the ‘Self’ remains for some time, and that particular time can be utilized for offering our prayers to the departed ‘Self’, which in reality has not really departed.',
    quote: 'Even when the guest is gone, the whole house is still filled with the fragrance for some time.',
    see: ['What it is in us that death does not end', 'Why one moonless night is kept for our ancestors', 'How to say now what was left unsaid'],
    whom: 'For anyone who misses someone, and left something unsaid.',
    when: 'In the days of Shradh, or whenever they come to mind',
    stays: 'A simple way to thank them and to let them go on',
  },
  'is-meditation-thoughtless-state': {
    question: 'ध्यान में बैठते ही इतने विचार क्यों आने लगते हैं?',
    begins: 'असल में ज़्यादा विचार नहीं आ रहे — द्रष्टा जाग रहा है, अब द्रष्टा सभी विचारों को देख पा रहा है। विचारों की इतनी बाढ़ हमेशा रही है; तुम्हारी सड़क पर सदा से, पूरे दिन, इतना यातायात रहता है।',
    quote: 'तुम सड़क किनारे बैठे हो और यातायात चल रहा है, तुम सिर्फ़ द्रष्टा हो।',
    see: ['विचार आते रहें, तब भी ध्यान कैसे होता है', 'ध्यान और समाधि में क्या अंतर है', 'श्वास को देखने से शुरुआत कैसे करें'],
    whom: 'उनके लिए, जो आँखें बंद करते ही विचारों से घिर जाते हैं।',
    when: 'अगली बार ध्यान में बैठने से पहले',
    stays: 'श्वास को देखने की एक सरल विधि',
  },
  'becoming-a-human-being-again': {
    question: 'We are human beings already. What is there to become again?',
    begins: 'When I look around, I find most of humanity has lost Human Being-ness and has either turned into ‘Human Doing’ or ‘Human Becoming’. Many of us are constantly engaged or shall I say distracted into some form of ‘Doing’.',
    quote: 'A rose flower is not trying to ‘become’ a jasmine flower.',
    see: ['Why the mind goes on working when we rest', 'What a sage under a tree does to be at peace', 'Why sitting still is not wasted time'],
    whom: 'For anyone whose mind goes on working when the work is done.',
    when: 'At the end of a full day',
    stays: 'A few moments each day in which to just be',
  },
};

/** The small words round them, in the article's own language. */
const AROUND = {
  en: { read: 'Read the article', minutes: 'min', see: 'What you will see', by: 'Gurudev Sri Anish' },
  hi: { read: 'पूरा लेख पढ़ें', minutes: 'मिनट', see: 'इस लेख में', by: 'गुरुदेव श्री अनीश' },
};

export const shortOf = ({ slug }) => DRAFTS[slug];
export const aroundIn = (lang) => AROUND[lang] ?? AROUND.en;
