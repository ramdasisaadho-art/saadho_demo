import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { moveInk } from './moveInk.js';

/**
 * Follow the existing button's whole hit area, without taking its focus or click.
 * Non-interactive marks and the footer also greet once as they come into view.
 */
export function useInkMotion(drawing, place) {
  const ref = useRef(null);
  useEffect(() => {
    const svg = ref.current;
    const greets = ['social', 'question', 'invitation'].includes(place);
    const target = svg.closest('button, a, label, [data-greets]') ?? svg.parentElement;
    let running = [];
    const stop = () => running.forEach((motion) => motion.cancel());
    const play = () => {
      if (target.matches(':disabled, [aria-disabled="true"]') || target.closest('[inert]')) return;
      if (running.some((motion) => motion.playState === 'running')) return;
      running = moveInk(svg, drawing);
    };
    const near = (e) => {
      if (e.pointerType === 'mouse' && !prefersReducedMotion()) play();
    };
    const focus = () => {
      if (target.matches(':focus-visible')) play();
    };
    target.addEventListener('pointerenter', near);
    target.addEventListener('pointerdown', play);
    target.addEventListener('focus', focus);
    target.addEventListener('click', play);
    let observer;
    if (greets && !prefersReducedMotion()) {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        play();
      }, { threshold: 0.8 });
      observer.observe(svg);
    }
    return () => {
      observer?.disconnect();
      stop();
      target.removeEventListener('pointerenter', near);
      target.removeEventListener('pointerdown', play);
      target.removeEventListener('focus', focus);
      target.removeEventListener('click', play);
    };
  }, [drawing, place]);
  return ref;
}
