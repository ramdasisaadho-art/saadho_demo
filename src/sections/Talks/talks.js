import { getCollection, getEntry } from 'astro:content';
import { formNamed } from '#forms/formNamed.js';
import { paintingNamed } from '#lib/images.js';
import { subjectOf } from '#lib/talks/address.js';
import { checkFirst } from '#lib/talks/check.js';
import { countChoices, passes } from '#lib/talks/filters.js';
import { listedTalks } from '#lib/talks/listed.js';
import { textForSearch } from '#lib/talks/load.js';
import { timesOf } from '#lib/talks/times.js';

/** How many talks the page is built with: the newest large, and twelve. The rest are fetched. */
const FIRST = 13;

/** The talks: the page that finds them (its words are in content/site/talks.yaml, not in the page). */
export const talks = {
  name: 'Talks',
  titled: false,
  parts: {
    // How a talk is found: the head of the page
    find: {
      // One sky from night to morning: the search in the night, the subjects in the mist; one goes in
      daybreak: {},
    },
    // The head's own parts (find/README.md, "Its parts"). How one comes to subjects from it
    tags: {
      // Small beads of dark glass on a gold thread under the search, in its night; it is wound round the chosen one
      beads: {},
    },
    // Its search, at rest and in use
    search: {
      // One pill with "Every subject"; pressed, the whole dawn rises into the title's place, and more words come
      rise: {},
    },
    // How a talk stands in the list
    card: {
      // Under the title begins what was asked; pressed, it rises and goes on, and the film waits small (card/)
      details: {},
    },
    // How a video comes up out of its picture in the theater (components/talks/FilmDark.jsx)
    film: {
      // As in a cinema: the picture goes nearly all dark on its way there, then the video comes
      cinema: {},
    },
    // How one goes on through the list
    more: {
      // The list in chapters, a year each, which goes on by itself and then rests, at the name of what comes next: October, or
      // 2025; pressed, it opens. Under it every year, and the months still to come
      rests: {},
    },
    // What stays at hand once the head has gone by
    bar: {
      // A small pebble of paper in the header, which opens where it is: the years, the subjects, the search
      pebble: {},
    },
    // How what a search finds is shown (found/README.md)
    found: {
      // The list's own card with two lines of what was found; "Details" opens all of it, each kind by itself
      leaf: {},
    },
  },
  attrs: {},
  holds: { title: false },
  async read(_, __, page) {
    const { first, ...words } = (await getEntry('talksPage', 'talks')).data;
    const { topics, tags } = (await getEntry('taxonomy', 'taxonomy')).data;
    const unknown = [...checkFirst(first, { topics, tags }), ...checkFirst(Object.keys(words.short), { topics, tags }, 'short')];
    if (unknown.length) throw new Error(unknown.join('\n'));

    const painting = await paintingNamed(words.daybreak.painting);
    const entries = await getCollection('talks');
    const all = await listedTalks(entries);
    const texts = new Map(textForSearch(entries).map((text) => [text.id, text]));
    const chosen = subjectOf(topics, page.subject);
    const on = all.filter((talk) => passes(talk, chosen));
    const whole = (talk) => ({ ...talk, ...texts.get(talk.id) });
    return {
      base: `/${page.id}`,
      // With a subject its title is the subject's
      title: page.ownTitle,
      subject: page.subject ?? null,
      topics,
      tags: tags.map(({ key, name }) => ({ key, name })),
      first,
      words: { ...words, daybreak: { ...words.daybreak, painting } },
      picture: { ...painting, night: words.daybreak.night },
      // For a question no talk answers
      ask: words.features.ask ? await formNamed('ask') : null,
      built: {
        items: on.slice(0, FIRST).map(whole),
        // The newest of all, which stands large once everything is shown, says what it is about: a page built with
        // a subject has it too, so its words needn't be waited for
        newest: all[0] && !on.slice(0, FIRST).includes(all[0]) ? whole(all[0]) : null,
        total: on.length,
        all: all.length,
        counts: countChoices(all, topics, tags, chosen),
        // Its years stand over it from the first: coming later, the name of the newest would push the talks down
        times: timesOf(on),
      },
      // Without script there is no "Show more talks": the rest of a subject's as plain links
      rest: page.subject ? on.slice(FIRST).map(({ id, title }) => ({ id, title })) : [],
    };
  },
};
