import { useState } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Tabs } from '#components/Tabs.jsx';
import { InkField } from '#forms/fields/InkField.jsx';
import { rupees } from '../../../given/giving.js';
import { CAUSES } from '../photos.js';
import { GiveChoices } from './GiveChoices.jsx';
import { StillPhoto } from './StillPhoto.jsx';
import './give-offering.css';

/**
 * The first step: what it is for (the small photographs), one time or monthly, how much, and monthly for how long.
 * smallRef: a ref that is given the frames of the small photographs, by cause
 */
export function GiveOffering({ id, words, gift, smallRef }) {
  const monthly = gift.tab === 'monthly';
  // One turned to the monthly tab with a cause that is given once only (useGift then takes the general one)
  const [isLeft, setLeft] = useState(false);
  const fault = gift.errors.amount;

  return (
    <>
      <fieldset className="give-causes">
        <legend className="give-causes__label t-meta t-strong">{words.cause.label}</legend>
        <div className="give-causes__all">
          {gift.causes.map(({ key, name }) => (
            <label key={key} className="give-cause t-meta">
              <input
                className="give-cause__input"
                type="radio"
                name={`${id}-cause`}
                value={key}
                checked={gift.cause === key}
                onChange={() => {
                  setLeft(false);
                  gift.setCause(key);
                }}
              />
              <StillPhoto ref={(el) => void (smallRef.current[key] = el)} photo={CAUSES[key]} className="give-cause__photo" />
              <span className="give-cause__name">{name}</span>
            </label>
          ))}
        </div>
        {monthly && isLeft && <p className="give-causes__note t-meta" role="status">{words.cause.onceOnly}</p>}
      </fieldset>
      <Tabs
        className="give-offering__tabs"
        label={words.heading}
        items={gift.tabs.map((tab) => ({ id: tab, label: words.tabs[tab] }))}
        value={gift.tab}
        onChange={(tab) => {
          setLeft(tab === 'monthly' && !gift.summary.cause.monthly);
          gift.setTab(tab);
        }}
      >
        <GiveChoices
          key={gift.tab}
          id={`${id}-amount`}
          label={words.amount.label}
          more={monthly && words.amount.monthly}
          items={gift.amounts.map((amount) => ({ key: amount, name: rupees(amount) }))}
          chosen={gift.picked}
          onChoose={gift.pick}
          describedBy={fault && `${id}-amount-fault`}
          large
        />
        {fault && <p className="give-offering__fault t-meta" id={`${id}-amount-fault`} role="alert">{words.errors.amount[fault]}</p>}
        <div className="give-offering__own">
          <InkField id={`${id}-own`} name="own" label={words.amount.own} messages={{}} error={fault === 'least'}>
            <span className="give-offering__rupee" aria-hidden="true">₹</span>
            <input {...gift.ownField} id={`${id}-own`} data-own="" enterKeyHint="next" aria-describedby={fault && `${id}-amount-fault`} />
          </InkField>
        </div>
        {monthly && (
          <div className="give-offering__length">
            <GiveChoices
              id={`${id}-length`}
              label={words.duration.label}
              items={Object.entries(words.duration.options).map(([months, name]) => ({ key: Number(months), name }))}
              chosen={gift.months}
              onChoose={gift.setMonths}
            />
            <p className="give-offering__note t-meta">{words.amount.monthlyNote}</p>
          </div>
        )}
      </Tabs>
      <Button type="submit" className="places-give__go" iconAfter={<ArrowIcon />}>{words.continue}</Button>
      <p className="places-give__note t-meta">{words.note}</p>
    </>
  );
}
