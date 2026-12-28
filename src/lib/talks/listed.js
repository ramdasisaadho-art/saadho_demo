import { getCollection, getEntry } from 'astro:content';
import { talksForPage, transcriptsToRead, withUnread } from './load.js';
import { drafts, nextOfTalks } from './talkPages.js';

/* The talks as the pages of the list are given them, from the site's own content. */

/** What the talks can be read in, while the feature "read" is on: { transcripts: Map(name of the file → what it holds), two }. */
async function toRead() {
  const { features } = (await getEntry('talksPage', 'talks')).data;
  return { transcripts: new Map(features.read ? (await getCollection('transcripts')).map(({ id, data }) => [id, data]) : []), two: features.two };
}

/** The talks as the list has them, newest first. entries: the collection, where it is there already */
export async function listedTalks(entries) {
  const { transcripts, two } = await toRead();
  return withUnread(talksForPage(entries ?? (await getCollection('talks'))), transcripts, two);
}

/** [{ id, said }] of each talk in the list that can be read; said as transcriptsToRead gives it. */
export async function readTalks() {
  const { transcripts, two } = await toRead();
  return talksForPage(await getCollection('talks'))
    .map((talk) => ({ id: talk.id, said: transcriptsToRead(talk, transcripts, two) }))
    .filter(({ said }) => said.length);
}

/**
 * What comes first after each talk, as a video's end says it: [{ id, next }], next: { talk: { id, title, seconds, tint, isUnread }, reason },
 * or null where nothing does, or without the feature "next". The drafts too, where they have a page.
 */
export async function firstNexts() {
  const { features } = (await getEntry('talksPage', 'talks')).data;
  const { nextOf } = features.next ? await nextOfTalks() : {};
  const { transcripts, two } = await toRead();
  return talksForPage(await getCollection('talks'), drafts).map(({ id }) => {
    const [first] = nextOf?.(id) ?? [];
    if (!first) return { id, next: null };
    const [{ id: next, title, seconds, tint, isUnread }] = withUnread([first.talk], transcripts, two);
    return { id, next: { talk: { id: next, title, seconds, tint, isUnread }, reason: first.reason } };
  });
}
