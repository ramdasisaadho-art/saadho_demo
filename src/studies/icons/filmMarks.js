// A large triangle for the 48px control, a little stage for the 40px one.
// Both drawings fit the same grid so their weight can be compared at 19px.
const ink = (d) => `<path d="${d}" fill="currentColor" fill-rule="evenodd"/>`;
const gold = (d) => `<path d="${d}" fill="var(--study-gold)"/>`;
const mirror = (art) => art + `<g transform="translate(32 0) scale(-1 1)">${art}</g>`;
const face = ink('M7.2 2.7Q17.1 7 29 16Q19 23.9 7.8 29.3L6.9 21 7.8 23.9 6.3 7.5 7.4 10Z');
const corner = ink('M1.1 5L12.6 4.6 11 5.3 13.2 5.8 11.6 7.5 4.3 8 4.4 13.2 1.1 14ZM1.2 18.5L4.2 19.1 4.5 24 13.1 24.8 12 27.5 1.1 27.1 2 25.6 1 26Z');
const curtain = ink('M1.3 4.2Q9 3.4 16 4.3Q14.6 11.8 6.6 16.7Q9.1 21 8.9 28.2L1 28.1 1.7 20 1.1 22ZM3 14.7Q9 12.3 11.4 6Q10.3 13.7 3 14.7Z');

export const films = {
  screen: {
    title: 'Wide screen',
    play: face + gold('M6.6 4.3L7.3 21 5.3 15ZM9.5 25.5L25 17.5 16.3 23.6ZM10 5L23.5 12 16 9.5Z'),
    theater: ink('M1 6Q12 4.5 30.4 5.5L31 18.5 30.3 16.5 30.9 26.5 16 26 19 25.4 1.1 26.4 1.6 20 1 22ZM4.4 8.5Q4.1 16 4.5 23.3Q14 23.6 27.6 22.9L27.5 8.1Z') +
      gold('M12.6 10.6Q17 12.4 21.5 16L12.7 21.4Q12 17 12.6 10.6ZM4.7 5L23 4.1 14.8 5.2ZM20 26.9L30 27.3 24 28Z'),
  },
  corners: {
    title: 'Open corners',
    play: ink('M6.9 2.1L18.3 8 15.7 7.4 28.9 15.8Q16.5 25.7 6.4 29.4L6.9 17.2 5.7 20ZM10.3 8L10 23.3Q16 20.2 22.5 16.1Z') +
      gold('M10 4L21 9.5 19 9.1ZM7.8 26.1L19 21 15.3 23.7Z'),
    theater: mirror(corner) + gold('M11.8 9.6Q17 11.9 22 16L11.9 22.7 12.3 19.1 11.4 19.8Z'),
  },
  stage: {
    title: 'Curtains',
    play: ink('M5.8 2.1C12.2 6.5 23.3 7.1 28.3 16C20.4 18.6 18.5 26.7 5.9 29.9Q10.7 16 5.8 2.1Z') +
      gold('M3.6 4Q8.7 15.1 3.7 28.4Q5.5 17 3.6 4ZM7.7 6.3Q13.1 9.9 23 12.5Q11.1 10.9 7.7 6.3Z'),
    theater: mirror(curtain) + gold('M12.8 13.7L20.8 19.4 12.5 24.6ZM8.4 27.7Q16 25.6 23.6 27.7L17 28.1Z'),
  },
  cut: {
    title: 'Clay print',
    play: ink('M5.6 4.7L13.4 4.2 29 15.3 27.3 17.5 12.3 28.3 5.5 27.6 6.3 13.8Z') +
      gold('M7.2 6L13.1 5.6 25 15 12.3 8 7.9 8.7 7 21Z'),
    theater: ink('M1.4 6.8L14.3 5.4 12.5 6.3 30.5 5.4 30.9 21.2 30.1 19.8 30.6 25.1 3.5 26.4 1.7 25 1 14 1.8 16ZM12.2 9.4Q11.2 16 12.2 22.6L22.2 15.8Z') +
      gold('M2.4 9L4.5 7.5 25 6.8 5 9.5 2.7 19ZM15 26.8L29 25.2 25.3 26.9Z'),
  },
  wings: {
    title: 'Side strokes',
    play: ink('M8 2.4Q22.2 9.4 29.2 16Q20.2 24.2 7.6 29.7L12 16.3Z') +
      gold('M5 3.1Q9.6 14.5 4.4 29Q3.7 18 5 3.1ZM10.7 7.2L24.5 14.5 19 12.3Z'),
    theater: mirror(ink('M4.1 5.2L8.8 4.9 6.9 7 9.6 6.1Q3 16 9.2 26.6L4.5 26.8Q.3 18.5 2.2 12L2.3 14.6Z')) +
      gold('M11.6 7.8Q19.9 12.3 23 16Q18 20.9 11.8 24.1L13.1 15.5Z'),
  },
};
