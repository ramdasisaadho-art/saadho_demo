import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useInView } from '#lib/hooks.js';
import { GoldGifts } from './GoldGifts.jsx';
import { GoldGrain } from './GoldGrain.jsx';
import { GoldHero } from './GoldHero.jsx';
import { photo } from './photos.js';
import './gold-fall.css';

const HAND = photo('glimpse-offering');
const STONE = photo('glimpse-swayambhu');

/**
 * The first screen and the inner power of Dāna, along one tall photograph: the hand at its top, the gold falling down it as one scrolls, light and
 * flowers at its foot. There the night of it runs into a second photograph: the stone, in gold.
 */
export function GoldFall({ title, hero, dana, onGift, giftRefs }) {
  const stone = useRef(null);
  const isReached = useInView(stone);
  return (
    <section className="dana-gold-fall" data-nav="dark" aria-label={title}>
      <div className="dana-gold-fall__scene">
        <img className="dana-gold-fall__photo" src={HAND.src} alt={HAND.alt} width={HAND.width} height={HAND.height} fetchPriority="high" />
        <GoldGrain />
      </div>
      <GoldHero title={title} words={hero} onGift={onGift} giftRefs={giftRefs} />
      <GoldGifts words={dana}>
        <img ref={stone} className={cx('dana-gold-fall__stone', isReached && 'is-lit')} src={STONE.src} alt={STONE.alt} width={STONE.width} height={STONE.height} loading="lazy" decoding="async" />
      </GoldGifts>
    </section>
  );
}
