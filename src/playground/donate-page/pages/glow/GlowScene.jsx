import { useState } from 'react';
import { cx } from '#lib/cx.js';
import { GlowLight } from './GlowLight.jsx';
import './glow-scene.css';

/**
 * A part of the page: a picture that comes out of its light, and words that follow it. On a phone the picture stands over the words; on a laptop it
 * is as tall as the screen, and the words lie in the dark beside it.
 *
 * side:  where the words are on a laptop: 'left' | 'right' | 'middle' (under the light, on its axis; on a phone too)
 * className: the scene's own, which frames its picture (glow-light.css)
 * after: what stands under the words, told whether it is light
 */
export function GlowScene({ id, picture, side = 'left', className, after, children }) {
  const [isLit, setLit] = useState(false);
  return (
    <section className={cx('glow-scene page-part', `glow-scene--${side}`, className)} data-nav="dark" aria-labelledby={`${id}-title`}>
      <GlowLight className="glow-scene__light" picture={picture} onLit={() => setLit(true)} />
      <div className="container glow-scene__stand">
        <div className={cx('glow-scene__words glow-words', isLit && 'is-lit')}>{children}</div>
        {after?.(isLit)}
      </div>
    </section>
  );
}
