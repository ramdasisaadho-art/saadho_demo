import { useEffect, useId, useRef, useState } from 'react';
import { Tabs } from '#components/Tabs.jsx';
import { headingId, SectionHead } from '#sections/parts/SectionHead.jsx';
import { prefersReducedMotion } from '#lib/motion.js';
import { rupees } from '../../given/giving.js';
import { AboutYou } from './AboutYou.jsx';
import { CrossingAnew } from './CrossingAnew.jsx';
import { WhatYouGive } from './WhatYouGive.jsx';
import './giving.css';

/* What it goes to, by the causes of giving.js */
export const PLACES = {
  winter: { photo: 'seva-moment-wa0056', crop: { right: '50% 62%', left: '50% 62%', narrow: '50% 66%' } },
  annadanam: { photo: 'seva-meal', crop: { right: '100% 40%', left: '100% 40%', narrow: '100% 15%' } },
  ashram: { photo: 'ashram-courtyard', crop: { right: '40% 50%', left: '40% 50%', narrow: '46% 60%' } },
  general: { photo: 'gurudev-folded-hands', crop: { right: '4% 40%', left: '4% 40%', narrow: '34% 40%' } },
};
// An amount that is being written crosses over once one has stopped
const WRITTEN_MS = 450;

/** An amount, once one has stopped writing it: `waits` while it is being written. */
export function useSettled(value, waits) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    if (!waits) return setSettled(value);
    const later = setTimeout(() => setSettled(value), WRITTEN_MS);
    return () => clearTimeout(later);
  }, [value, waits]);
  return waits ? settled : value;
}

/**
 * How one gives: the great word of this part is what one gives. The amount begins on the paper and crosses over into the photograph of what it is for;
 * another amount, or another cause, and it crosses anew. First what and how much, then the person, under the same amount.
 * gift: useGift's
 */
export function Giving({ words, gift }) {
  const id = useId();
  const ground = useRef(null);
  const was = useRef(gift.step);
  // A step that is taken is seen from its head, with the amount over it
  useEffect(() => {
    if (was.current === gift.step) return;
    was.current = gift.step;
    ground.current.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }, [gift.step]);
  const { form, prayer } = words;
  const amount = useSettled(gift.amount, gift.own !== '');
  const isAbout = gift.step === 'details';
  const { cause, monthly, months } = gift.summary;
  const goesTo = [cause.name, ...(monthly ? [form.amount.monthly, form.duration.options[months]] : [])];
  return (
    <section className="across-giving" data-step={gift.step} aria-labelledby={headingId('giving')}>
      <div className="container">
        <SectionHead id="giving" align="center" title={prayer.heading} intro={prayer.pause} />
      </div>
      <Tabs className="across-giving__tabs" items={gift.tabs.map((tab) => ({ id: tab, label: form.tabs[tab] }))} value={gift.tab} onChange={gift.setTab} label={form.heading}>
        <div className="across-ground across-part across-part--high-wide across-giving__ground" data-side="right" ref={ground}>
          <CrossingAnew side="right" word={amount === null ? '₹' : rupees(amount)} {...PLACES[cause.key]} />
          <form
            className="across-part__says across-giving__form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (isAbout) gift.submit();
              else gift.next();
            }}
          >
            <p className="across-giving__to t-title-s">
              {goesTo[0]}
              {goesTo.length > 1 && <span className="t-body">{goesTo.slice(1).join(' · ')}</span>}
            </p>
            {isAbout ? <AboutYou id={id} words={words} gift={gift} onBack={gift.back} /> : <WhatYouGive id={id} form={form} gift={gift} onceOnly={Boolean(words.winter)} />}
          </form>
        </div>
      </Tabs>
    </section>
  );
}
