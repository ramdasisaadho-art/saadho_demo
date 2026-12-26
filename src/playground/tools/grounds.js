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
  bright: { label: 'bright film', isDark: true, picture: '/talks/stills/anxiety-and-meditation.avif' },
  dark: { label: 'dark film', isDark: true, picture: '/talks/stills/108-ka-vigyan.avif' },
  painting: { label: 'painting', isDark: true, picture: valley },
};
