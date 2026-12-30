import { useEffect, useId, useRef } from 'react';
import { Tabs } from '#components/Tabs.jsx';
import { headingId, SectionHead } from '#sections/parts/SectionHead.jsx';
import { prefersReducedMotion } from '#lib/motion.js';
import { rupees } from '../../given/giving.js';
import { AboutYou } from '../across/AboutYou.jsx';
import { PLACES, useSettled } from '../across/Giving.jsx';
import { WhatYouGive } from '../across/WhatYouGive.jsx';
import { Ground } from './Ground.jsx';
import './giving.css';

/**
 * How one gives: here it is the amount that goes over, into the photograph of what it is for. Another amount, or another cause, takes its place by light and
 * comes the last little way. First what and how much, then the person, under the same amount.
 * gift: useGift's
 */
export function Giving({ words, gift }) {
  const id = useId();
  const top = useRef(null);
  const was = useRef(gift.step);
  // A step that is taken is seen from its head, with the amount over it
  useEffect(() => {
    if (was.current === gift.step) return;
    was.current = gift.step;
    top.current.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }, [gift.step]);
  const { form, prayer } = words;
  const amount = useSettled(gift.amount, gift.own !== '');
  const isAbout = gift.step === 'details';
  const { cause, monthly, months } = gift.summary;
  const every = monthly && [form.amount.monthly, form.duration.options[months]].join(' · ');
  return (
    <section className="whisper-giving" data-step={gift.step} aria-labelledby={headingId('giving')}>
      <div className="container">
        <SectionHead id="giving" align="center" title={prayer.heading} intro={prayer.pause} />
      </div>
      <Tabs className="whisper-giving__tabs" items={gift.tabs.map((tab) => ({ id: tab, label: form.tabs[tab] }))} value={gift.tab} onChange={gift.setTab} label={form.heading}>
        <div className="whisper-giving__top" ref={top}>
          <Ground id="amount" tag="div" side="right" as="p" anew crossing={{ ...PLACES[cause.key], word: amount === null ? '₹' : rupees(amount) }} className="whisper-giving__ground">
            <form
              className="whisper-giving__form"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                if (isAbout) gift.submit();
                else gift.next();
              }}
            >
              <p className="whisper-giving__to t-heading">
                {cause.name}
                {every && <span className="t-body-s">{every}</span>}
              </p>
              {isAbout ? <AboutYou id={id} words={words} gift={gift} onBack={gift.back} /> : <WhatYouGive id={id} form={form} gift={gift} onceOnly={Boolean(words.winter)} />}
            </form>
          </Ground>
        </div>
      </Tabs>
    </section>
  );
}
