import valley from '#assets/paintings/valley-at-dusk.webp?url';

/*
  What a component may lie on, as the site has it (stage.css has the colours):
    label    how it is listed
    isDark   its words are cream, and the gold rings what the keyboard is on
    picture  what is under it
*/
export const GROUNDS = {
  paper: { label: 'paper' },
  sand: { label: 'sand' },
  night: { label: 'night', isDark: true },
  bright: { label: 'bright video', isDark: true, picture: '/talks/stills/authenticity-leads-to-bliss.avif' },
  dark: { label: 'dark video', isDark: true, picture: '/talks/stills/kali-maa-ki-tasveer-ghar-mein.avif' },
  painting: { label: 'painting', isDark: true, picture: valley },
};
