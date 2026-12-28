import { Button } from '#components/Button.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { ms, token } from '#lib/motion.js';
import { say } from '#lib/talks/tell.js';
import { CardsDetails } from '#sections/Talks/CardsDetails.jsx';
import { nameOf, nextOf, yearOf } from '#sections/parts/list/more/rests/steps.js';
import { TheEnd } from '#sections/parts/list/more/rests/TheEnd.jsx';
import { YearsRow } from '#sections/parts/list/more/rests/YearsRow.jsx';
import { DownArrow } from './DownArrow.jsx';
import { rise } from './rise.js';
import './foot-mist.css';

/**
 * The next films stand there already, their upper part clear and the rest in the paper's mist. A press anywhere on them
 * draws the mist away, down over the page, and the others rise after them. A year that begins there has its name over them. The
 * years lie on the clear paper under it.
 * all, end: useListHere.js
 */
export function FootMist({ isComing, all, ...way }) {
  const { words, times, link, older, end, total } = way;
  const next = nextOf(way, end);
  if (!older) return <TheEnd {...way} isAll={!way.narrowed} />;
  const label = isComing ? words.foot.coming : next ? say(words.foot.goOnTo, { time: nameOf(next.time) }) : words.list.more;
  return (
    <div className="foot-mist" data-part="more" data-begins={next?.begins || undefined}>
      <div className="foot-mist__films" aria-hidden="true" inert data-goes="">
        {next?.begins && (
          <p className="foot-mist__head">
            <span className="t-title">{next.time}</span>
            <span className="foot-mist__rule"><Ornament name="rule-l" stretch /></span>
            <span className="t-meta foot-mist__count">{say(words.more.items, { n: next.year.count })}</span>
          </p>
        )}
        <CardsDetails talks={all.slice(end, end + 2)} />
      </div>
      <div className="foot-mist__on">
        <Button className="foot-mist__press" iconAfter={<DownArrow />} aria-busy={isComing || undefined} onClick={() => older()}>{label}</Button>
        <span className="foot-mist__count t-meta">
          {next && !next.begins ? say(words.foot.inYear, { n: end - next.year.at, all: next.year.count, year: next.year.key }) : say(words.list.shown, { n: end, all: total })}
        </span>
      </div>
      {next && <YearsRow {...{ times, link, words }} here={yearOf(way, end)} />}
    </div>
  );
}

/** Those that stood in the mist are where they were, and it goes from them; the others rise. */
FootMist.brings = (articles) => {
  if (!articles.length) return;
  const top = Math.round(articles[0].getBoundingClientRect().top);
  const inMist = articles.filter((el) => Math.abs(Math.round(el.getBoundingClientRect().top) - top) < 2);
  const travels = token('--motion') !== '0';
  for (const el of inMist) {
    // A card comes by light of itself; these are there
    for (const its of el.parentElement.getAnimations({ subtree: true })) if (el.contains(its.effect.target)) its.finish();
    el.animate(travels ? mistOver(el.offsetWidth * 9 / 16) : [{ opacity: 0.4 }, { opacity: 1 }], { duration: ms('--dur-settle'), easing: token('--ease-tone') });
  }
  rise(articles.filter((el) => !inMist.includes(el)));
};
/** The mist as foot-mist.css has it over a film, as it is with a pointer near, and drawn down until it is clear of the words under it. */
const mistOver = (still) =>
  [-2.16 * still, 0].map((y) => ({ maskImage: 'linear-gradient(#000 60%, transparent 81%)', maskSize: `100% ${4 * still}px`, maskRepeat: 'no-repeat', maskPosition: `0 ${y}px` }));
