import { z } from 'astro/zod';
import { formNamed } from '#forms/formNamed.js';
import { photoNamed } from '#lib/images.js';

/** The Satsang page's opening: its title (the page's own), a line under it, a photograph, the two
    forms it opens, and along the foot the page's `facts`: what is true of every Satsang (the day, the time, the language
    and how it is held), over which the browser says what it has worked out of the next one. */
export const satsangHero = {
  name: 'SatsangHero',
  titled: false,
  designs: {
    // The words on the left, beside the photo's subject; they dissolve while a form is open
    left: {},
  },
  attrs: {
    photo: z.string(),
    // The buttons' words: what opens content/forms/join.yaml and ask.yaml
    join: z.string(),
    ask: z.string(),
    // What Join says once the doors are open and while the Satsang is live, and where it leads then
    joinLive: z.string(),
    live: z.string(),
    // By the hour a Satsang begins where the viewer is, and for a Satsang whose language isn't known yet
    yourTime: z.string(),
    noLanguage: z.string(),
  },
  async read({ opening }, { photo, join, ask, joinLive, live, yourTime, noLanguage }, page) {
    if (opening.length !== 1) throw new Error(`needs one paragraph, the line under the title, and has ${opening.length}`);
    if (page.facts.length !== 4) throw new Error(`needs four facts at the top of the page (the day, the time, the language, how it is held), and has ${page.facts.length}`);
    return {
      content: { photo: await photoNamed(photo), title: page.title, lede: opening[0].text },
      join: { form: await formNamed('join'), label: join },
      ask: { form: await formNamed('ask'), label: ask },
      live: { label: joinLive, href: live },
      words: { facts: page.facts, label: page.factsLabel, yourTime, noLanguage },
    };
  },
};
