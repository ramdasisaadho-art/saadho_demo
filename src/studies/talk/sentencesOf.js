/*
  The sentences of a passage. Where a machine wrote it down without a mark (one file in three) they are told by
  their words: in Hindi one ends with its verb; in English one ends before a word that begins another. What can't
  be told so is left out: better none than half of one.
*/

// What is left at the end may have no mark; asking for one here would try again from every letter of a text without
const MARKED = /[^.?!।]+[.?!।]*/g;
/** A text whose sentences would be longer than this, in words, has no marks to speak of. */
const TOO_LONG = 40;

const set = (words) => new Set(words.trim().split(/\s+/));

/** Returns { sentences: [text], opening: the text from where its first sentence begins, isMarked }. */
export function sentencesOf(text) {
  const words = text.split(/\s+/);
  const marked = (text.match(MARKED) ?? []).filter((one) => /[.?!।]$/.test(one));
  // A quotation's marks go: the sentence is often only a part of it
  if (marked.length > words.length / TOO_LONG) return { sentences: marked.map((one) => one.replace(/["“”]/g, '').trim()), opening: text, isMarked: true };
  const { all, first } = /[\u0900-\u097f]/.test(text) ? inHindi(words) : inEnglish(words);
  return { sentences: all.map(([from, to]) => words.slice(from, to).join(' ')), opening: words.slice(first).join(' '), isMarked: false };
}

const VERB = /^(है|हैं|था|थे|थी|हूं|हूँ|होगा|होगी|होंगे|करें|रहें|लें|\S+(िए|ेगा|ेगी|ेंगे|ोगे|ोगी|ूंगा|ाएगा|ाएगी|ाएंगे))$/;
const AFTER_VERB = set('है हैं था थे थी');
// After its verb it goes on with these, or asks
const GOES_ON = set('कि ना न नहीं तो जो जब जिस जिसे जिसको जिसमें भी ही क्या या क्योंकि');
// …and with these another begins, of which they are no part
const JOINS = set('और तो बट लेकिन क्योंकि अब');

/** Both return { all: [[from, to]], first }: what is sure to be a sentence, by its words' numbers; where the first one begins. */
function inHindi(words) {
  const all = [];
  let first = 0;
  let from = 0;
  words.forEach((word, i) => {
    const next = words[i + 1];
    if (!VERB.test(word) || AFTER_VERB.has(next)) return;
    // The passage's first words may be the end of what was said before it
    if (from && next && !GOES_ON.has(next) && from < i) all.push([from, i + 1]);
    from = i + 1;
    while (JOINS.has(words[from])) from++;
    first ||= from;
  });
  return { all, first: first < words.length / 2 ? first : 0 };
}

// Before these one ends, and they are no part of the next
const BREAKS = set('so but because and now then okay ok yeah right well');
// These begin the next…
const BEGINS = set(`
  if when what why how where who let's you we i it he she they this there your our can do don't
  you'll we'll i'll it'll they'll you're we're i'm they're you've we've i've it's that's there's he's she's`);
// …but not after these, with which none ends
const OPEN = set(`
  a an the of to in on at by for from with about into and or but so if than that which who what when where why how is are was were be been am do does did
  has have had will would can could should not never very really like as because my your our their his its i you we they he she it it's i'm you're we're
  they're there's let's this these those every each some any all say says said tell know think see feel want start starts whole uh um most more such means
  call called gonna even just then only also whatever wherever whenever until while whether become becomes other probably between give gives put try both
  suddenly make makes our two one`);
// None that stands alone begins with these…
const NO_START = set(`
  of to in on at by for from with about into than that which is are was were be been am do does did has have had will would can could should not very
  really like as means become becomes it's that's this it he she they him his her their these those us me uh um`);
// …and one that begins with these is a question, or half of one
const ASKS = /^(what|why|how|where|who|when)$/;
const VERBS = /^(is|are|will|has|means|becomes?|gives?|needs?|should|can|was|\S+'(s|re|ll))$/;

function inEnglish(words) {
  const said = words.map((word) => word.toLowerCase());
  const all = [];
  let first = 0;
  let from = 0;
  const isSentence = (own) => {
    if (NO_START.has(own[0]) || OPEN.has(own.at(-1))) return false;
    if (ASKS.test(own[0]) && !/^(is|are|do|does|did|can|should|will)$/.test(own[1])) return false;
    // With one verb it is one sentence; with none it is a few words in a row
    return own.filter((word) => VERBS.test(word)).length === 1;
  };
  said.forEach((word, i) => {
    const isBreak = BREAKS.has(word);
    if (!isBreak && !(BEGINS.has(word) && i && !OPEN.has(said[i - 1]))) return;
    if (from && from < i && isSentence(said.slice(from, i))) all.push([from, i]);
    from = isBreak ? i + 1 : i;
    first ||= from;
  });
  return { all, first: first < words.length / 2 ? first : 0 };
}
