import { fetched } from '#lib/fetched.js';

/** A long title, one in Hindi, a short one. */
const SLUGS = ['pitra-moksha-amavasya-how-life-is-a-continuum', 'is-meditation-thoughtless-state', 'becoming-a-human-being-again'];

/** The three articles every card is shown with. They are there before the piece is, so that the playground finds what is to be pressed (tools/asIf.js). */
const all = await fetched('/playground/articles.json');
export const THREE_ARTICLES = SLUGS.map((slug) => all.find((article) => article.slug === slug)).filter(Boolean);
