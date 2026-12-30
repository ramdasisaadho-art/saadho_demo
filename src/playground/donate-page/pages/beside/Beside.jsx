import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { NAV_COMPACT } from '#lib/breakpoints.js';
import { useHydrated, useMediaQuery } from '#lib/hooks.js';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { BesideBar } from './BesideBar.jsx';
import { BesideFires } from './BesideFires.jsx';
import { BesideGiving } from './BesideGiving.jsx';
import { BesideHeld } from './BesideHeld.jsx';
import { BesidePower } from './BesidePower.jsx';
import { BesidePrayer } from './BesidePrayer.jsx';
import { BesideScenes } from './BesideScenes.jsx';
import { BesideSheet } from './BesideSheet.jsx';
import { BesideThanks } from './BesideThanks.jsx';
import { namesOf, offeringLine } from './offering.js';
import { CAUSE_PHOTOS } from './photos.js';
import { scenesOf } from './scenes.js';
import { useBeside } from './useBeside.js';
import { useSceneSeen } from './useSceneSeen.js';
import './beside.css';

export const theme = 'dusk';

/**
 * The giving is there from the first screen and stays beside one, and what it is for goes along with the photograph one is looking at, as long as nothing was
 * pressed (useBeside). On a laptop it is a column, on a phone a card and then a bar, which open on a sheet.
 */
export default function Beside({ words, giving }) {
  const id = useId();
  const gift = useBeside(giving);
  const isWide = !useMediaQuery(NAV_COMPACT);
  const isHere = useHydrated();
  const scenes = useMemo(() => scenesOf(words), [words]);
  const names = useMemo(() => namesOf(words, giving), [words, giving]);
  const seen = useSceneSeen(gift.follow);
  const [sheetState, setSheetState] = useState('closed');
  const [thanks, setThanks] = useState(null);
  const sheet = useRef(null);
  const [card, bar, barButton, lastButton, sheetPhoto, heldPhoto] = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];
  const isOnSheet = sheetState !== 'closed';
  const { form } = words;

  // Whether the giving is on this already, or will be by itself
  const isTurned = ({ cause, monthly }) => !gift.fixed || (gift.cause === cause && (!monthly || gift.tab === 'monthly'));

  const openSheet = (from) => sheet.current.open({ ...from, touch: matchMedia('(pointer: coarse)').matches });
  const offer = (e, from) => {
    const button = e.currentTarget;
    let goes;
    // (drawn before the sheet is measured)
    flushSync(() => {
      goes = gift.offer();
    });
    if (goes && !isWide) openSheet({ button, ...from });
  };

  // Given: the photograph of what it went to grows, from where one has just seen it
  useEffect(() => {
    if (!gift.isDone) return;
    const photo = CAUSE_PHOTOS[gift.cause];
    const { x, y, w, h } = rectOf((isOnSheet ? sheetPhoto : heldPhoto).current);
    setThanks({
      photo,
      was: isOnSheet ? photo.narrow : photo.position,
      is: isWide ? photo.position : photo.narrow,
      from: { x, y, width: w, height: h },
      round: 24,
      line: offeringLine(gift.summary, form),
      isMonthly: gift.tab === 'monthly',
    });
  }, [gift.isDone]);

  return (
    <main className="beside">
      <div className="beside__pair">
        <BesideGiving
          id={id}
          gift={gift}
          words={words}
          names={names}
          photo={CAUSE_PHOTOS.annadanam}
          cardRef={card}
          seenRef={seen(scenes[0].gift)}
          isAbout={isWide && !isOnSheet && gift.step === 'details'}
          onOffer={(e) => offer(e)}
        />
        <div className="beside__seen">
          <BesideScenes scenes={scenes} seen={seen} isTurned={isTurned} isWide={isWide} onGift={(button) => gift.start(button.gift)} />
          <BesidePower dana={words.dana} seenRef={seen(words.prayer.button.gift)} isWide={isWide} />
          <BesideHeld cause={gift.cause} isOn={isWide && !isOnSheet && gift.step === 'details'} frame={heldPhoto} />
        </div>
      </div>
      <BesideFires fires={words.fires} />
      <BesidePrayer
        prayer={words.prayer}
        buttonRef={lastButton}
        onGift={(e) => {
          const button = e.currentTarget;
          flushSync(gift.back);
          openSheet({ button });
        }}
      />
      <BesideBar
        gift={gift}
        form={form}
        names={names}
        after={card}
        last={lastButton}
        isAway={isOnSheet || Boolean(thanks)}
        barRef={bar}
        buttonRef={barButton}
        onOffer={(e) => offer(e, { from: bar.current, corner: 20 })}
      />
      {isHere && createPortal(
        <BesideSheet
          id={`${id}-sheet`}
          gift={gift}
          words={words}
          names={names}
          isAside={isWide && !isOnSheet}
          controllerRef={sheet}
          photoRef={sheetPhoto}
          onStateChange={setSheetState}
          onClosed={() => !gift.isDone && gift.close()}
        />,
        document.body,
      )}
      {thanks && (
        <BesideThanks
          given={thanks}
          words={form.done}
          closeLabel={form.close}
          // (the sheet is under it, and goes unseen)
          onGrown={() => document.getElementById(`${id}-sheet`).close()}
          onClose={(again) => {
            setThanks(null);
            gift.again();
            if (again) window.scrollTo({ top: 0, behavior: 'instant' });
          }}
        />
      )}
    </main>
  );
}
