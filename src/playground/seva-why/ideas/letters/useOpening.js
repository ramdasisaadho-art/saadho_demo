import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { inkOf, laid, lettersOf } from './pictures.js';
import { spread } from './spread.js';
import { water } from './water.js';

// Of the scene, or of the window where that is lower: so much is in sight before anything begins
const MOST = 0.78;
// Points to a px, at most, and in all: a phone has them drawn in a few ms
const SHARP = 2;
const POINTS = 3200000;
// The places that are asked when the water reaches them (spread.js)
const PLACES = 90000;

/**
 * How far it is, 0 to 1: the sheet moves it (letters.css). Asked of the transition itself while it runs: in Safari the property's own value jumps to its end as
 * soon as anything about the scene is styled anew.
 */
function openOf(scene) {
  const runs = scene.getAnimations().find((one) => one.transitionProperty === '--letters-open');
  return runs?.effect.getComputedTiming().progress ?? Number(getComputedStyle(scene).getPropertyValue('--letters-open'));
}

/** All that is worked out before it runs. Gives what draws it, or null where the browser can't. */
function make({ scene, img, letters, canvas, from }) {
  const room = scene.getBoundingClientRect();
  const sharp = Math.min(SHARP, window.devicePixelRatio, Math.sqrt(POINTS / (room.width * room.height)));
  const ink = lettersOf(letters, room, sharp);
  canvas.width = ink.width;
  canvas.height = ink.height;
  const place = Math.max(2, Math.sqrt((room.width * room.height) / PLACES));
  const [w, h] = [Math.round(room.width / place), Math.round(room.height / place)];
  const at = spread({ ink: inkOf(ink, w, h), w, h, em: parseFloat(getComputedStyle(letters).fontSize) / place, from });
  return water(canvas, { width: room.width, height: room.height, photo: laid(img, room, sharp), letters: ink, reached: { at, w, h } });
}

/**
 * The letters open once, a while after most of the scene is in sight; how long they rest and how long the water runs is the sheet's. One who has flown past
 * finds it open. Until the photograph is there, or if it never comes, the sentence stands in plain ink.
 * from: where the water starts, [x, y] of the scene, 0 to 1
 * Gives the refs scene, photo (what the <img> lies in), letters and canvas;  is: 'rest', 'opens', 'open';  hasWater: false, and the sheet lets one melt into the other
 */
export function useOpening(from) {
  const [scene, photo, letters, canvas] = [useRef(null), useRef(null), useRef(null), useRef(null)];
  const [is, setIs] = useState('rest');
  // null: not made yet
  const [hasWater, setHasWater] = useState(null);
  const isOpen = is === 'open';
  const isReady = hasWater !== null;
  const [x, y] = from;
  // Once it is open it stays so
  const turns = (to) => setIs((was) => (was === 'open' ? was : to));

  // When it opens
  useEffect(() => {
    if (isOpen) return undefined;
    if (prefersReducedMotion()) {
      setIs('open');
      return undefined;
    }
    const el = scene.current;
    const watcher = new IntersectionObserver(
      (told) => {
        // (several at once on a busy machine: the last is how it is now)
        const { intersectionRect: seen, boundingClientRect: all, rootBounds } = told.at(-1);
        if (all.bottom < 0) setIs('open');
        else if (openOf(el) > 0) return;
        else turns(isReady && seen.height >= MOST * Math.min(all.height, rootBounds?.height ?? window.innerHeight) ? 'opens' : 'rest');
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    const ends = (e) => e.target === el && e.propertyName === '--letters-open' && openOf(el) > 0 && setIs('open');
    watcher.observe(el);
    el.addEventListener('transitionend', ends);
    return () => {
      watcher.disconnect();
      el.removeEventListener('transitionend', ends);
    };
  }, [isOpen, isReady]);

  // How it is drawn: made as one comes near, and again for another width; and only in sight is anything drawn
  useEffect(() => {
    if (isOpen || prefersReducedMotion()) return undefined;
    const el = scene.current;
    let drawing = null;
    let frame = 0;
    let made = 0;
    let width = 0;
    const makes = async () => {
      made += 1;
      const mine = made;
      width = el.offsetWidth;
      drawing?.end();
      drawing = null;
      setHasWater(null);
      turns('rest');
      const img = photo.current.querySelector('img');
      try {
        await Promise.all([document.fonts.ready, img.decode()]);
      } catch {
        return;
      }
      if (mine !== made) return;
      try {
        drawing = make({ scene: el, img, letters: letters.current, canvas: canvas.current, from: [x, y] });
      } catch {
        // (a chip that won't take it)
      }
      drawing?.draw(0, 0);
      setHasWater(Boolean(drawing));
    };
    const draws = (time) => {
      drawing?.draw(openOf(el), time / 1000);
      frame = requestAnimationFrame(draws);
    };
    const near = new IntersectionObserver((told) => told.at(-1).isIntersecting && !made && makes(), { rootMargin: '100% 0px' });
    const sight = new IntersectionObserver((told) => {
      cancelAnimationFrame(frame);
      if (told.at(-1).isIntersecting) frame = requestAnimationFrame(draws);
    });
    const sized = new ResizeObserver(() => {
      if (!made || el.offsetWidth === width) return;
      if (openOf(el) > 0) setIs('open');
      else makes();
    });
    const watchers = [near, sight, sized];
    watchers.forEach((one) => one.observe(el));
    return () => {
      made = -1;
      cancelAnimationFrame(frame);
      drawing?.end();
      watchers.forEach((one) => one.disconnect());
    };
  }, [isOpen, x, y]);

  return { scene, photo, letters, canvas, is, hasWater };
}
