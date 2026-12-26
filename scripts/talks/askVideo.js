import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { secondsToLength } from '../../src/lib/talks/length.js';
import { LANGUAGE_CODES } from './transcripts.js';

/* Asks YouTube about one film, once: its title, day, length, language and description, and the
   captions it has. The answer is kept in node_modules/.cache/talks/add/<id>/ so that going through
   it again (a step that failed, a better guess at the subjects) does not ask again; `again` asks anew.

   Captions are chosen as transcripts.js wants them: the ones put up with the film in English and
   Hindi, and YouTube's own ("-orig": what it heard, not a translation of it). They are saved as
   <id>.<code>.json3 and <id>.<code>-orig.json3, which is how transcripts.js and language.js read them. */

export const ADD_CACHE = 'node_modules/.cache/talks/add';
const PAUSE_MS = 1500;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** What yt-dlp said, in words for someone who isn't a programmer. */
function refusal(run) {
  const said = (run.stderr || run.error?.message || '').trim().split('\n').filter(Boolean).pop() ?? 'no answer';
  if (run.error?.code === 'ENOENT') return 'yt-dlp is not installed. It is the program that asks YouTube (brew install yt-dlp).';
  if (/private|unavailable|removed|not exist|terminated/i.test(said)) return `YouTube says this film is not there to be seen: ${said.replace(/^ERROR: /, '')}`;
  if (/429|too many|sign in|bot|rate/i.test(said)) return `YouTube would not answer now (${said.replace(/^ERROR: /, '')}). Try again in an hour or so.`;
  return `YouTube did not answer: ${said.replace(/^ERROR: /, '')}`;
}

/** The first json3 address of a language's captions in yt-dlp's list, or null. */
const json3 = (formats) => (formats ?? []).find((f) => f.ext === 'json3')?.url ?? null;

/** Which captions to take: [{ file, url }] (file as the name it is saved under). */
export function captionsWanted(id, { subtitles = {}, automatic_captions: auto = {} }) {
  const wanted = [];
  for (const code of Object.values(LANGUAGE_CODES).flat()) if (json3(subtitles[code])) wanted.push({ file: `${id}.${code}.json3`, url: json3(subtitles[code]) });
  for (const code of Object.keys(auto).filter((c) => c.endsWith('-orig'))) if (json3(auto[code])) wanted.push({ file: `${id}.${code}.json3`, url: json3(auto[code]) });
  return wanted;
}

/**
 * Asks about the film `id`. Returns { video, folder, notes }: `video` is what YouTube said
 * ({ title, description, published, length, code }), `folder` has the captions fetched, `notes` says
 * in words which captions could not be fetched. Throws, in plain words, if YouTube gives no answer at all.
 */
export async function askVideo(id, { again = false } = {}) {
  const folder = `${ADD_CACHE}/${id}`;
  const answer = `${folder}/video.json`;
  if (again) rmSync(folder, { recursive: true, force: true });
  const notes = [];
  if (!existsSync(answer)) {
    const run = spawnSync('yt-dlp', ['-j', '--skip-download', '--no-warnings', '--no-playlist', `https://www.youtube.com/watch?v=${id}`], { encoding: 'utf8', maxBuffer: 1 << 28 });
    if (run.status !== 0) throw new Error(refusal(run));
    mkdirSync(folder, { recursive: true });
    writeFileSync(answer, run.stdout);
  }
  const said = JSON.parse(readFileSync(answer, 'utf8'));
  for (const { file, url } of captionsWanted(id, said)) {
    if (existsSync(`${folder}/${file}`)) continue;
    await sleep(PAUSE_MS);
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`YouTube answered ${response.status}`);
      const text = await response.text();
      JSON.parse(text);
      writeFileSync(`${folder}/${file}`, text);
    } catch (error) {
      notes.push(`the captions ${file.slice(id.length + 1, -6)} could not be fetched (${error.message})`);
    }
  }
  const day = String(said.release_date ?? said.upload_date ?? '');
  return {
    folder,
    notes,
    video: {
      title: String(said.title ?? '').trim(),
      description: said.description ?? '',
      published: /^\d{8}$/.test(day) ? `${day.slice(0, 4)}-${day.slice(4, 6)}-${day.slice(6)}` : null,
      length: said.duration ? secondsToLength(Math.round(said.duration)) : null,
      code: said.language ?? null,
    },
  };
}
