import { ms, token } from '#lib/motion.js';

/** Row after row they rise out of the paper, a little way and by light, once what stood there has nearly gone (leaves.js).
    after: how long they wait for it, ms */
export function rise(articles, after = ms('--dur-quick')) {
  const travels = Number(token('--motion'));
  const tops = [...new Set(articles.map((el) => Math.round(el.getBoundingClientRect().top)))];
  for (const el of articles) {
    const row = tops.indexOf(Math.round(el.getBoundingClientRect().top));
    el.animate([{ opacity: 0, translate: `0 ${28 * travels}px` }, { opacity: 1, translate: '0 0' }], {
      duration: ms('--dur-bloom'),
      easing: token('--ease-settle'),
      delay: after + row * 4 * ms('--stagger'),
      fill: 'backwards',
    });
  }
}
