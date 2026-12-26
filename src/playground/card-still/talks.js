import { parse } from 'yaml';
import { lengthToSeconds } from '#lib/talks/length.js';
import siteWords from '/content/site/talks.yaml?raw';
import taxonomy from '/content/site/taxonomy.yaml?raw';
import desires from '/content/talks/when-all-your-desires-disappear.yaml?raw';
import fears from '/content/talks/how-fears-impact-our-expressions.yaml?raw';
import feelings from '/content/talks/bhavnaon-ka-samudra-dubane-ki-firaak-mein.yaml?raw';
import happiness from '/content/talks/pursuit-of-happiness.yaml?raw';
import job from '/content/talks/spiritual-path-making-job-feel-heavier.yaml?raw';
import kali from '/content/talks/kali-maa-ki-tasveer-ghar-mein.yaml?raw';

const talkOf = (id, file) => {
  const talk = parse(file);
  return { ...talk, id, seconds: lengthToSeconds(talk.length) };
};

/** Real talks, each of them a trial for a card: the first beside its neighbours, then one with three questions (a state
    opens this one), one with none, one without a summary, one with fourteen, one with a title of three lines. */
export const TALKS = [
  talkOf('spiritual-path-making-job-feel-heavier', job),
  talkOf('kali-maa-ki-tasveer-ghar-mein', kali),
  talkOf('how-fears-impact-our-expressions', fears),
  talkOf('when-all-your-desires-disappear', desires),
  talkOf('pursuit-of-happiness', happiness),
  talkOf('bhavnaon-ka-samudra-dubane-ki-firaak-mein', feelings),
];

const words = parse(siteWords);
const { topics, tags } = parse(taxonomy);
const names = new Map([...topics, ...tags].map(({ key, name }) => [key, name]));

/** What a page of talks gives its cards (TalksContext). A subject leads nowhere here. */
export const CONTEXT = {
  words,
  features: words.features,
  subject: (key) => ({ key, name: names.get(key) ?? key, link: { href: `#${key}` } }),
};
