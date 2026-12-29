import { cx } from '#lib/cx.js';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section.css';
import { MealStream } from './MealStream.jsx';
import { STREAMS } from './photos.js';
import './meal-streams.css';

/** Two sacred streams: two photographs from edge to edge of the window, that run into one another. words: words.streams;  goesOn: the night of
    Winter Seva comes up out of the dark they end in, and they leave it room */
export function MealStreams({ words, goesOn }) {
  return (
    <section id="streams" className={cx('program-section meal-streams', goesOn && 'meal-streams--goes-on')} aria-labelledby={headingId('streams')}>
      <div className="container">
        <SectionHead id="streams" className="meal-streams__head" eyebrow={words.eyebrow} title={words.heading} intro={words.intro} />
      </div>
      <div className="meal-streams__both">
        {words.groups.map((group, i) => <MealStream key={group.title} photo={STREAMS[i]} {...group} />)}
      </div>
    </section>
  );
}
