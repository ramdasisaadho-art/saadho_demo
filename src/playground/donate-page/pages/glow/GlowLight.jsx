import { useEffect, useRef, useState } from 'react';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { Photo } from '#components/Photo.jsx';
import { useNear, useReadTo } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import './glow-light.css';

/**
 * A picture that comes out of its own light. It lies in the dark but for a small glow where its lamp, its fire, its bowl is; as that comes up the
 * screen, the light spreads from it until the whole picture is there, and then breathes. At its edges it stays dark, so it never has a frame.
 *
 * picture: one of pictures.js, which says where in the picture the light burns
 * lit:     the parent says when, instead of its place on the screen
 * onLit:   told once, as the light begins to spread: the words follow it
 * first:   the page's first picture, fetched before all else
 * children: what belongs in the picture, placed by the same measures (glow-light.css)
 * The parent sizes it, frames it and says how far the dark reaches in from each side (glow-light.css).
 */
export function GlowLight({ picture, lit, onLit, first = false, className, children }) {
  const box = useRef(null);
  const source = useRef([]);
  const reached = useReadTo(source, 0.8);
  const isNear = useNear(box);
  const [isThere, setThere] = useState(false);
  const isLit = (lit ?? reached) && isThere;

  // A light that spreads over a picture still on its way would find nothing
  useEffect(() => {
    const image = box.current.querySelector('img');
    const there = () => setThere(true);
    if (image.complete && image.naturalWidth) return there();
    // One that can't be loaded has no light to give, but its words must come
    image.addEventListener('load', there);
    image.addEventListener('error', there);
    return () => {
      image.removeEventListener('load', there);
      image.removeEventListener('error', there);
    };
  }, []);
  useEffect(() => {
    if (isLit) onLit?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLit]);

  return (
    <div
      ref={box}
      className={cx('glow-light', isLit && 'is-lit', isNear && 'is-near', className)}
      style={{ '--ratio': picture.width / picture.height, '--sx': picture.light.x, '--sy': picture.light.y }}
    >
      <div className="glow-light__in">
        <Photo photo={picture} eager={first} fetchPriority={first ? 'high' : undefined} className="glow-light__picture" />
        {children}
        <span className="glow-light__dark glow-light__dark--far" />
        <span className="glow-light__dark glow-light__dark--mid" />
        <span className="glow-light__dark glow-light__dark--close" />
        <span className="glow-light__lamp">
          <Lamplight lit />
        </span>
        <span className="glow-light__edges" />
        <span ref={(el) => (source.current[0] = el)} className="glow-light__source" />
      </div>
    </div>
  );
}
