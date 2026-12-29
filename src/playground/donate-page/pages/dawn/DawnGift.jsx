import { useId, useRef, useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { ChoiceIcon } from '#components/icons/PenIcon.jsx';
import { Tabs } from '#components/Tabs.jsx';
import { InkField } from '#forms/fields/InkField.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { PartsLine } from '#forms/PartsLine.jsx';
import { DawnAmounts } from './DawnAmounts.jsx';
import { DawnCause } from './DawnCause.jsx';
import { DawnHead } from './DawnHead.jsx';
import './dawn-gift.css';

/** The first step in the room of light: once or each month, what for, and how much. */
export function DawnGift({ words, verse, gift, titleId }) {
  const id = useId();
  const amounts = useRef(null);
  // One turned to the monthly tab with a cause that is given once: it has become another, and that is said
  const [isTurned, setTurned] = useState(false);
  const isMonthly = gift.tab === 'monthly';
  const fault = gift.errors.amount;

  const onTab = (tab) => {
    const { monthly } = gift.summary.cause;
    setTurned(tab === 'monthly' && !monthly);
    gift.setTab(tab);
  };
  const onSubmit = (e) => {
    e.preventDefault();
    if (!gift.next()) amounts.current.querySelector('button').focus();
  };

  return (
    <form className="dawn-room__step dawn-gift" noValidate onSubmit={onSubmit}>
      <div className="dawn-room__scroll no-bar" data-beside>
        <DawnHead verse={verse} title={words.heading} titleId={titleId} />
        <div className="dawn-gift__tabs dawn-room__rise">
          <Tabs className="dawn-gift__choice" items={gift.tabs.map((tab) => ({ id: tab, label: words.tabs[tab] }))} value={gift.tab} onChange={onTab} label={words.steps.gift}>
            <DawnCause
              label={words.cause.label}
              causes={gift.causes}
              value={gift.cause}
              note={isTurned && words.cause.onceOnly}
              onChange={(key) => {
                setTurned(false);
                gift.setCause(key);
              }}
            />
            <DawnAmounts ref={amounts} label={words.amount.label} amounts={gift.amounts} picked={gift.picked} onPick={gift.pick} faultId={`${id}-fault`} />
            <p className="dawn-room__fault dawn-gift__fault t-meta" id={`${id}-fault`} aria-live="polite">{fault && words.errors.amount[fault]}</p>
            <div className="dawn-gift__own dawn-room__rise" style={{ '--i': 5 }}>
              <InkField id={`${id}-own`} name="own" label={words.amount.own} messages={{}}>
                <span className="dawn-gift__sign" aria-hidden="true">₹</span>
                <input id={`${id}-own`} {...gift.ownField} aria-describedby={`${id}-fault`} enterKeyHint="done" />
              </InkField>
            </div>
            {isMonthly && (
              <div className="dawn-gift__long dawn-room__rise" role="group" aria-labelledby={`${id}-long`}>
                <p className="t-statement-s" id={`${id}-long`}>{words.duration.label}</p>
                <div className="dawn-gift__lengths">
                  {Object.entries(words.duration.options).map(([months, label]) => (
                    <button key={months} type="button" className="dawn-gift__length t-body" aria-pressed={gift.months === Number(months)} onClick={() => gift.setMonths(Number(months))}>
                      <ChoiceIcon either />
                      {label}
                    </button>
                  ))}
                </div>
                <p className="dawn-gift__note t-body-s">{words.amount.monthlyNote}</p>
              </div>
            )}
          </Tabs>
        </div>
      </div>
      <div className="dawn-room__foot dawn-room__rise" style={{ '--i': 6 }}>
        <div className="dawn-gift__on">
          <PanelAction type="submit" face="on" faces={{ on: { label: words.continue, icon: <ArrowIcon /> } }} />
        </div>
        <PartsLine all={gift.steps.length} at={gift.stepIndex} />
      </div>
    </form>
  );
}
