import { existsSync, rmSync } from 'node:fs';
import { checkTalks } from '../../src/lib/talks/check.js';
import { talk } from '../../src/lib/talks/talk.js';
import { askVideo } from './askVideo.js';
import { readCaptions } from './captions.js';
import { fromYouTube, hashtagWords, splitDescription } from './description.js';
import { captionShare } from './language.js';
import { freeSlug, slugOf } from './slug.js';
import { makeStills } from './stills.js';
import { createTalkFile, readTalkFiles, renderTalk } from './talkFile.js';
import { talkOfVideo } from './talkData.js';
import { because, suggestSubjects } from './subjects.js';
import { readSubjects } from './taxonomy.js';
import { captionsIn, makeTranscripts } from './transcripts.js';
import { youtubeId } from './videoId.js';

/* One new film → one talk: its file (as a draft), its two pictures and its transcript, with a word
   on what is left for a person to do.

     node scripts/talks/add.js "https://youtu.be/wcjvAjEM0LU" [more addresses …] [--dry] [--ask-again]
     make talk URL="https://youtu.be/wcjvAjEM0LU"

   YouTube is asked once for each film (askVideo.js); several films are taken one after the other, with a
   pause. A film that has a file already is left as it is, whatever is missing from it (--finish makes
   only that: its pictures, its transcript). A file is never written over, and a step that fails does
   not stop the others: the words at the end say how to do it later.

     --dry         ask, and say what would be made; write nothing
     --finish      for a film that is there: make its missing pictures and transcript, nothing else
     --ask-again   forget what YouTube said last time (it is kept, so that going through it again does not ask) */

const HELP = 'node scripts/talks/add.js <YouTube address> [more addresses …] [--finish] [--dry] [--ask-again]';
const PAUSE_BETWEEN_FILMS_MS = 5000;
const PICTURES = (slug) => [`assets/talks/${slug}.avif`, `assets/talks/${slug}-square.avif`];
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

function readArguments(argv) {
  const args = { addresses: [], flags: new Set() };
  for (const a of argv) {
    if (['--dry', '--finish', '--ask-again'].includes(a)) args.flags.add(a.slice(2));
    else if (a.startsWith('--')) throw new Error(`Doesn't know "${a}".\n${HELP}`);
    else args.addresses.push(a);
  }
  if (!args.addresses.length) throw new Error(`Needs the address of a YouTube film.\n${HELP}`);
  return args;
}

/** How many talks have each topic and tag, to settle between two that fit as well. */
function usedKeys(files) {
  const counts = new Map();
  for (const { data } of files.values()) for (const key of [...data.topics, ...data.tags]) counts.set(key, (counts.get(key) ?? 0) + 1);
  return counts;
}

/** All the words YouTube's captions say, for a guess at the subjects: the film's own language first. */
function wordsSaid(folder, id, language) {
  const names = [`${id}.${language}-orig.json3`, `${id}.${language}.json3`, `${id}.en.json3`, `${id}.hi.json3`];
  const name = names.find((n) => existsSync(`${folder}/${n}`));
  return name ? readCaptions(`${folder}/${name}`).map((cue) => cue.text).join(' ') : '';
}

/** Pictures for a talk; the lines to say what happened. Either both are made, or none. */
async function makePictures(slug, data, say) {
  if (PICTURES(slug).every(existsSync)) return say('pictures', 'are there already, left as they are');
  try {
    const [line] = await makeStills([{ slug, youtube: data.youtube, still: data.still }]);
    if (!PICTURES(slug).every(existsSync)) throw new Error(line.replace(`${slug}: `, ''));
    say('made', `${PICTURES(slug)[0]} and ${PICTURES(slug)[1]} (${line.replace(`${slug}: `, '')} of YouTube's three)`);
  } catch (error) {
    PICTURES(slug).forEach((path) => rmSync(path, { force: true }));
    say('left', `no pictures: ${error.message.split('\n')[0]}`, `later: node scripts/talks/stills.js ${slug}`);
  }
}

/** The transcript from the captions that were fetched. */
function makeWords(slug, data, folder, say) {
  const maps = captionsIn(folder);
  const report = makeTranscripts({ talks: [{ slug, ...data }], auto: maps, uploaded: maps });
  for (const name of report.made) say('made', `content/transcripts/${name}.yaml (the captions, as a machine wrote them: state raw; a person reading it through makes it refined)`);
  for (const line of report.off) say('made', `content/transcripts/${line.split(': ')[0]}.yaml, turned off: ${line.slice(line.indexOf(': ') + 2)}`);
  if (report.same) say('transcript', 'is there already, left as it is');
  if (report.without.length) say('left', 'no transcript: YouTube has no captions for this film in its language yet', `later: node scripts/talks/add.js "https://youtu.be/${data.youtube}" --finish --ask-again (when it has)`);
}

/** The subjects, as words for the end of the report. */
function describeSubjects(guess, subjects) {
  const lines = ['Subjects (a suggestion, from the words of its title, description and talk; look them over):'];
  const named = (items) => items.map((i) => `${i.name} (${i.key})`).join(', ');
  if (guess.placeholder) lines.push('  Nothing in its words pointed at a subject, so these are only the ones most talks have, to make the file whole. Change them.');
  lines.push(`  topics: ${named(guess.topics)}`, `  tags:   ${named(guess.tags)}`);
  if (!guess.placeholder) for (const item of [...guess.topics, ...guess.tags].filter((i) => i.why.length)) lines.push(`    ${item.name}: ${because(item.why)}`);
  const near = [...guess.near.topics.map((i) => ({ ...i, kind: 'topic' })), ...guess.near.tags.map((i) => ({ ...i, kind: 'tag' }))];
  if (near.length) {
    lines.push('  Came near, but not chosen:');
    for (const i of near) lines.push(`    ${i.kind} ${i.name} (${i.key}): ${because(i.why)}`);
  }
  lines.push(`  Every topic: ${subjects.topics.map((t) => t.key).join(', ')}`, '  Every tag, with the words that lead to it: content/site/taxonomy.yaml');
  return lines;
}

async function addOne(address, flags) {
  const id = youtubeId(address);
  const out = [];
  const say = (what, text, later) => out.push(`  ${what.padEnd(10)} ${text}${later ? `\n${' '.repeat(13)}${later}` : ''}`);
  if (!id) return { lines: [`"${address}" is not a YouTube address. It looks like https://www.youtube.com/watch?v=wcjvAjEM0LU or https://youtu.be/wcjvAjEM0LU.`], failed: true };

  const files = readTalkFiles();
  const there = files.get(id);
  if (there && !flags.has('finish')) {
    const missing = [!PICTURES(there.slug).every(existsSync) && 'pictures', !existsSync(`content/transcripts/${there.slug}.yaml`) && 'transcript'].filter(Boolean);
    return {
      lines: [
        `This film is there already: ${there.path}. Nothing was changed.`,
        ...(missing.length ? [`It has no ${missing.join(' and no ')} yet. To make ${missing.length > 1 ? 'those' : 'that'} only: node scripts/talks/add.js "https://youtu.be/${id}" --finish`] : []),
      ],
      asked: false,
    };
  }
  if (!there && flags.has('finish')) return { lines: [`There is no talk of the film ${id} yet, so there is nothing to finish. Leave out --finish to make it.`], failed: true };

  // Only the transcript needs YouTube again: the file and the pictures are made from what is there
  const wantsWords = !there || !existsSync(`content/transcripts/${there.slug}.yaml`);
  let answer = { video: null, folder: null, notes: [] };
  try {
    if (wantsWords) answer = await askVideo(id, { again: flags.has('ask-again') });
  } catch (error) {
    return { lines: [`Nothing was made. ${error.message}`], failed: true, asked: true };
  }
  const { video, folder, notes } = answer;

  let slug = there?.slug;
  let data = there?.data;
  let guess = null;
  const subjects = readSubjects();
  if (!there) {
    // What the description says of this talk alone: not the links and the words about Gurudev on every film
    const description = fromYouTube(video.description);
    const { summary, questions = [] } = splitDescription(description);
    guess = suggestSubjects({
      subjects,
      counts: usedKeys(files),
      title: video.title,
      told: [summary, ...questions, hashtagWords(video.description)].filter(Boolean).join(' '),
      said: wordsSaid(folder, id, video.code?.startsWith('hi') ? 'hi' : 'en'),
    });
    const made = talkOfVideo({
      youtube: id,
      ...video,
      description,
      share: captionShare(id, folder),
      topics: guess.topics.map((t) => t.key),
      tags: guess.tags.map((t) => t.key),
    });
    data = { ...made.data, draft: true };
    const checked = talk.safeParse(data);
    const taken = new Set([...files.values()].map((f) => f.slug));
    slug = freeSlug(slugOf(data.title, data.subtitle), taken);
    const problems = checked.success ? [] : checked.error.issues.map((i) => `${i.path.join('.')} ${i.message}`);
    if (!problems.length) problems.push(...checkTalks({ talks: [{ id: slug, data: checked.data }], taxonomy: { topics: subjects.topics, tags: subjects.tags } }));
    if (problems.length) return { lines: ['Nothing was made: what YouTube said does not make a whole talk.', ...problems.map((p) => `  ${p}`)], failed: true, asked: true };
    if (flags.has('dry')) return { lines: [`Would make content/talks/${slug}.yaml:`, '', renderTalk(data), ...describeSubjects(guess, subjects)], asked: true };
    createTalkFile(slug, data);
    say('made', `content/talks/${slug}.yaml (draft: true, so it is in no list and not on the built site; its page is there while you work (make dev))`);
  } else if (flags.has('dry')) {
    return { lines: [`Would make the missing parts of content/talks/${slug}.yaml.`], asked: true };
  }

  await makePictures(slug, data, say);
  if (wantsWords) makeWords(slug, data, folder, say);
  else say('transcript', 'is there already, left as it is');
  for (const note of notes) say('note', note);

  const lines = [`${there ? 'Finished' : 'Added'} "${data.title}" (${data.language === 'hi' ? 'Hindi' : 'English'}, ${data.length}, ${data.published}):`, ...out];
  if (!there) {
    lines.push('', `Its page: /talks/${slug}   (with \`make dev\` running: http://localhost:5170/talks/${slug})`, '', ...describeSubjects(guess, subjects));
    const summary = data.summary
      ? "the summary is the first sentences of YouTube's description: shorten it, or write your own"
      : "YouTube's description had no summary: write one of a sentence or two, or leave it out";
    lines.push(
      '',
      'Left for a person:',
      `  1. Open its page and read it: the title, the questions${data.questions ? '' : ' (none were found in the description)'}, and the summary: ${summary}.`,
      '  2. Look over the subjects above; change them in the file if they are not right. To lead on to other talks, see content/talks/README.md.',
      `  3. Take the line "draft: true" out of content/talks/${slug}.yaml: that puts it on the site. Until then it is left out of the lists and of the built site.`,
    );
  }
  return { lines, asked: true };
}

export async function run(argv) {
  const args = readArguments(argv);
  let failed = 0;
  let asked = false;
  for (const address of args.addresses) {
    if (asked) await sleep(PAUSE_BETWEEN_FILMS_MS);
    const result = await addOne(address, args.flags);
    asked = result.asked ?? false;
    if (result.failed) failed++;
    console.log(`${args.addresses.length > 1 ? `\n── ${address}\n` : ''}${result.lines.join('\n')}`);
  }
  if (failed) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
