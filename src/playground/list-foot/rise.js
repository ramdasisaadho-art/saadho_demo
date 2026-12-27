import { ms, token } from '#lib/motion.js';
import { travels } from '#sections/Talks/more/rests/leaf.js';

/** Row after row the films rise a little way out of the paper, by light. after: how long the first waits, ms */
export function rise(articles, after = 0) {
  const tops = [...new Set(articles.map((el) => Math.round(el.getBoundingClientRect().top)))];
  const rows = articles.map((el) => tops.indexOf(Math.round(el.getBoundingClientRect().top)));
  const from = `0 ${28 * travels()}px`;
  articles.forEach((el, i) => {
    el.animate({ opacity: [0, 1], translate: [from, '0 0'] }, {
      duration: ms('--dur-bloom'),
      easing: token('--ease-settle'),
      delay: after + rows[i] * 4 * ms('--stagger'),
      fill: 'backwards',
    });
  });
}
