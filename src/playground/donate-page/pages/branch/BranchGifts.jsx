import { useId, useRef, useState } from 'react';
import { Quote } from '#components/Quote.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { arrives } from '#components/arrive/arrives.js';
import { useInView } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { BranchPainting } from './BranchPainting.jsx';
import { FallenLeaf } from './FallenLeaf.jsx';
import './branch-gifts.css';

/**
 * What giving does within the one who gives. The branch grows in from the right, bare, and as young leaves come the four gifts come to light under it, each where the
 * branch is over it: a word of Sanskrit and its name. The words of one are there when it is pressed; the first has its own as the branch is in leaf.
 *
 * words: words.dana
 */
export function BranchGifts({ words }) {
  const id = useId();
  const bough = useRef(null);
  const isSeen = useInView(bough, 0.22);
  const [chosen, setChosen] = useState(null);
  const wasAsked = useRef(false);
  const lay = useRef(null);
  const choose = (i) => {
    wasAsked.current = true;
    setChosen((now) => (now === i ? null : i));
  };

  return (
    <section className="branch-gifts" aria-labelledby={`${id}-title`}>
      <div className="container">
        <div className="branch-gifts__head" ref={arrives}>
          <p className="branch-gifts__sanskrit t-hindi" lang="sa">{words.sanskrit}</p>
          <SectionHead id={id} eyebrow={words.eyebrow} title={words.heading} intro={words.intro} />
        </div>

        <div className="branch-gifts__bough" ref={bough} data-seen={isSeen || undefined}>
          <BranchPainting season="spring" mirrored goes={isSeen} onGrown={() => !wasAsked.current && setChosen(0)} className="branch-gifts__branch" />
          <ul className="branch-gifts__all">
            {words.items.map(({ title, hindi, text }, i) => (
              <li key={title} className="branch-gifts__one" style={{ '--i': i }}>
                <button type="button" className="branch-gifts__name" aria-expanded={i === chosen} aria-controls={`${id}-${i}`} onClick={() => choose(i)}>
                  <FallenLeaf season="spring" isHere={i === chosen} lay={lay} high={190} />
                  <span className="branch-gifts__word t-title" lang="hi">{hindi}</span>
                  <span className="t-heading">{title}</span>
                </button>
                <p id={`${id}-${i}`} className={cx('branch-gifts__text t-body', i === chosen && 'is-on')}>{text}</p>
              </li>
            ))}
          </ul>
        </div>

        <div ref={arrives}>
          <Quote quote={words.quote.text} name={words.quote.name} size="m" align="center" marks className="branch-gifts__quote" />
        </div>
      </div>
    </section>
  );
}
