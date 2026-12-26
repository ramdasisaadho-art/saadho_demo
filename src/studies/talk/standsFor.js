import { sentencesOf } from './sentencesOf.js';

/*
  The sentence that stands for a passage of a talk: of its own whole sentences of a few words, the one that says
  most of what this passage comes back to and the others don't, and that can be read alone. Nothing is written
  or put together here, only chosen, in English, in Hindi, and in Hindi's letters with English among it.
*/

/** So many words. Fewer, down to FEW, only where there is nothing else. */
const SHORT = 5;
const LONG = 16;
const FEW = 3;
const LONG_UNMARKED = 12;

const set = (words) => new Set(words.trim().split(/\s+/));

// Words that carry nothing by themselves
const EMPTY = set(`
  a an the and or but so if then than that this these those there here it its it's he she they them his her their we us our you your i me my mine
  is are was were be been being am do does did done doing have has had will would can could should may might must shall of to in on at by for from
  with about into as not no yes just only also very really like even more most much many some any all every each one two first second other another
  same such own what which who whom whose when where why how because while until again now ever never always still too up down out over under say said
  says tell call called know think see let let's go going come comes get gets got make makes want way thing things something anything okay ok right
  yeah well uh um kind lot little bit mean don't doesn't didn't can't won't isn't aren't i'm you're we're they're he's she's that's there's what's
  i've you've we've i'll you'll we'll gonna start starts whatever
  है हैं हो हूं हूँ था थे थी थीं होता होती होते होना हुआ हुई हुए होगा होगी होंगे गया गई गए जाता जाती जाते जाए जाना रहा रही रहे कर करना करता
  करते करती करो किया की के का को से में मे पर पे ने तक तो भी ही और या कि जो वो वह ये यह इस उस इन उन इसका उसका इसके उसके इसकी उसकी इसको उसको इसे
  उसे जिस जिसका जिसको किस किसी कोई कुछ क्या क्यों कैसे कैसा कब कहां कहाँ कौन अब तब जब जहां वहां यहां मैं मैंने मेरा मेरी मेरे मुझे मुझको हम हमारा
  हमारी हमारे हमें हमको तुम तुम्हारा तुम्हारी तुम्हारे तुम्हें तुमने आप आपका आपकी आपके आपको आपने अपना अपनी अपने एक दो बहुत नहीं ना न मत बस फिर
  सब सभी लेकिन मगर बट क्योंकि इसलिए अगर यदि ऐसा ऐसी ऐसे वैसे जैसे जैसा साथ लिए बाद पहले पास बात चीज दे देना देता लेना ले लो सकता सकते सकती वाला
  वाली वाले अंदर द इज इट ओके राइट यू आर टू इन ऑफ एंड`);

// How a sentence begins that hangs on the one before it
const HANGS = set(`
  and or but so then because that's that this these those it it's its he she they them his her their which who also like yeah yes no okay ok right
  well uh um now not maybe even oh there there's another before till starts as i i'm my can't otherwise
  और या लेकिन मगर बट तो क्योंकि इसलिए इसीलिए फिर वो वह ये यह उस इस उसका इसका उसके इसके उसकी इसकी उसको इसको उसे इसे उसमें इसमें उन इन उनका उनकी
  उनके उनको उन्हें इन्हें उन्होंने उसने इसने इससे उससे इतना उतना इतनी कि जो जिसका जिनको जिसको जिसमें जिससे यही वही ऐसा ऐसे ऐसी अब भी ही एंड सो
  हां हाँ नहीं जी ओके राइट ना मैं मेरा मेरी मेरे मुझे चलो देखो`);
// …or that waits for its other half, and it hasn't come
const WAITS = /^(if|when|once|while|जब|अगर|यदि|जहां|जितन\S|जिन|जिस)\s/i;
const COMES = /,|\b(then|will|you'll|becomes?)\b|(^|\s)(तो|तब|उतन\S|वहां)\s/i;
// Someone or something named earlier, whom one who reads this alone doesn't know
const LEANS =
  /\b(he|she|they|them|him|his|her|this|that|these|those|i|my|there)\b|(^|\s)(उसने|उन्होंने|उनका|उनकी|उनके|उसका|उसकी|उसके|इसका|इसकी|इसके|उसको|इसको|उस|उन|मैं|मैंने|मेरा|मेरी|मेरे|मुझे|वो|यह|ये)(?=\s)/i;
// About the hour itself: a greeting, whose question comes next, where the link is
const HOUSE =
  /question|asked|asking|thank|please|good (morning|evening)|namaste|welcome|channel|youtube|chat box|camera|projecting|close your eyes|प्रश्न|सवाल|पूछ|नमस्|धन्यवाद|स्वागत|गुरुदेव|आंखें? बंद/i;
// "foreign" is what the machine writes where it hears another language
const STUMBLES = /\b(uh|um|hmm|okay|yeah|yes|hello|excellent|foreign|let me|you know|i mean)\b|\[|>>|\bright\?/i;
// How things are, rather than what once happened
const IS = /\b(is|are|becomes?|means|gives?|will)\b|(है|हैं|हो|गा|गे|गी)[.?!।]*$/i;

const bare = (word) => word.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, '');
const wordsIn = (said) => said.split(/\s+/).map(bare).filter(Boolean);

/** passages: the words of each. Returns what stands for each, in their order. */
export function standsFor(passages) {
  const spoken = passages.map((text) => {
    const times = new Map();
    for (const word of wordsIn(text)) if (!EMPTY.has(word)) times.set(word, (times.get(word) ?? 0) + 1);
    return times;
  });
  // A word counts for more the oftener it is said here, and the fewer other passages have it
  const among = new Map();
  for (const times of spoken) for (const word of times.keys()) among.set(word, (among.get(word) ?? 0) + 1);
  const weigh = (word, times) => Math.sqrt(times.get(word)) * (1 + Math.log(passages.length / among.get(word)));

  const taken = [];
  return passages.map((text, p) => {
    const { sentences, opening, isMarked } = sentencesOf(text);
    let best = null;
    for (const said of sentences) {
      const words = wordsIn(said);
      if (words.length < FEW || words.length > LONG) continue;
      const own = new Set(words.filter((word) => !EMPTY.has(word)));
      // A film often opens with a moment that is said again later
      if (taken.some((other) => [...own].filter((word) => other.has(word)).length > own.size * 0.6)) continue;

      let worth = [...own].reduce((sum, word) => sum + weigh(word, spoken[p]), 0) / Math.sqrt(own.size + 2);
      if (words.length < SHORT) worth *= 0.4;
      // Without marks the longer it is, the likelier it is two
      if (!isMarked && words.length > LONG_UNMARKED) worth *= 0.5;
      if (HANGS.has(words[0]) || (isMarked && /^\p{Ll}/u.test(said)) || (WAITS.test(said) && !COMES.test(said))) worth *= 0.4;
      if (LEANS.test(said)) worth *= 0.7;
      if (HOUSE.test(said)) worth *= 0.3;
      if (STUMBLES.test(said) || words.some((word, i) => word === words[i - 1] || (EMPTY.has(word) && word === words[i - 2]))) worth *= 0.3;
      if (/\?$/.test(said)) worth *= 1.2;
      if (IS.test(said)) worth *= 1.5;
      if (!best || worth > best.worth) best = { said, worth, own };
    }
    if (best) taken.push(best.own);
    return best?.said ?? `${opening.split(/\s+/).slice(0, 12).join(' ')}…`;
  });
}
