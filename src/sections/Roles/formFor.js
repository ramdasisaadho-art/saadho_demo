import { say } from '#lib/talks/tell.js';

/** The application (formNamed) made out for one role: {role}, {department} and {place} in its title and byline are that role's. */
export function formFor(form, { title, department, place }) {
  const filled = (words) => say(words, { role: title, department, place });
  return { ...form, words: { ...form.words, title: filled(form.words.title), byline: filled(form.words.byline) } };
}
