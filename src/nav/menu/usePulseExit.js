import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { afterAnimations, onceDone, prefersReducedMotion } from '#lib/motion.js';
import { isPlainClick } from '#lib/links.js';
import { pulseFrom } from './ripple.js';

/**
 * Leaving the phone menu through a link, with Donate's pulse (Donate without pages of its
 * own, which is simply a link to its page): the tap pours clay into the pill, the clay
 * spills out over the menu as a wave with the paper close behind (the same pulse that
 * opens a level: useMenuSteps, MenuPulse), and once the wave has left a fresh page, the
 * link is followed and the menu closes. It waits for the wave itself (lib/motion.js), so
 * its timing stays in the CSS.
 *
 * It stays a real link: a click meant for a new tab or window (a modifier key; a middle
 * click never arrives as a click) is the browser's own; Enter plays the pulse like a tap;
 * under reduced motion the link is followed at once, with nothing travelling. Another tap
 * while the wave plays changes nothing, and closing the menu meanwhile (Esc, ☰) calls it
 * off. Each opening of the menu starts afresh.
 *
 * open: the menu is open; scroller: the menu's scroller (the pulse is placed in it);
 * onNavigate: closes the menu, once the link is followed.
 * Returns
 *   pulse      the pulse once tapped (ripple.js, pulseFrom: where it spreads from, how
 *              far, at what pace), for MenuPulse and the header's marks; else null. It
 *              stays until the menu next opens, so the fresh page drains away with the menu.
 *   waveRef    for MenuPulse, so the wave itself can be waited for
 *   link(href) props for the link (a Button): href, its pill's pour, and the click
 */
export function usePulseExit({ open, scroller, onNavigate }) {
  const [exit, setExit] = useState(null);
  const waveRef = useRef(null);
  const going = useRef(false);

  // A fresh start each time the menu opens (set during render, so the last wave is never
  // drawn again)
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setExit(null);
  }
  useEffect(() => {
    if (open) going.current = false;
  }, [open]);

  const follow = (href) => {
    window.location.assign(href);
    onNavigate?.();
  };
  const leaves = useEffectEvent(follow);

  useEffect(() => {
    if (!exit || !open) return;
    // Once both ripples have spread past the farthest corner, leaving a fresh page
    return onceDone(afterAnimations(waveRef.current), () => leaves(exit.href));
  }, [exit, open]);

  const link = (href) => ({
    href,
    pour: true,
    poured: exit?.href === href,
    onClick: (e) => {
      if (!isPlainClick(e)) return;
      e.preventDefault();
      if (going.current) return;
      going.current = true;
      if (prefersReducedMotion() || !scroller.current) return follow(href);
      setExit({ href, pulse: pulseFrom(e.currentTarget, scroller.current) });
    },
  });

  return { pulse: exit?.pulse ?? null, waveRef, link };
}
