import { useLayoutEffect, useRef, useState } from 'react';
import { fetched } from '#lib/fetched.js';
import './middle-cards.css';

/** A long title, one in Hindi, a short one: there before the piece is, so that the playground finds what is to be pressed (tools/asIf.js). */
const SLUGS = ['pitra-moksha-amavasya-how-life-is-a-continuum', 'is-meditation-thoughtless-state', 'becoming-a-human-being-again'];
const all = await fetched('/playground/articles.json');
const ARTICLES = SLUGS.map((slug) => all.find((article) => article.slug === slug)).filter(Boolean);
const WORDS = { minutes: 'min', inShort: 'In short', close: 'Close', read: 'Read the article' };

/**
 * The same three articles on the cards of one design, in a row.
 * isOpen: the playground asks for an open one: the first is, if none is yet;  go: tells it what a press has done
 * oneAtATime: they would lie over each other
 */
export function MiddleCards({ Card, isOpen = false, go, oneAtATime = false }) {
  const [open, setOpen] = useState([]);
  useLayoutEffect(() => {
    setOpen((now) => (isOpen ? (now.length ? now : [SLUGS[0]]) : []));
  }, [isOpen]);
  // The stage has what it shows in its middle: the list stays as high as it has been, so that a card that grows doesn't go up as well
  const list = useRef(null);
  useLayoutEffect(() => {
    const el = list.current;
    let [wide, high] = [0, 0];
    const watch = new ResizeObserver(() => {
      if (el.offsetWidth !== wide) [wide, high, el.style.minHeight] = [el.offsetWidth, 0, ''];
      high = Math.max(high, el.offsetHeight);
      el.style.minHeight = `${high}px`;
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const turn = (slug) => {
    const others = open.filter((one) => one !== slug);
    const next = open.includes(slug) ? others : [...(oneAtATime ? [] : others), slug];
    setOpen(next);
    go(next.length ? 'open' : 'closed');
  };
  return (
    <ul className="middle-cards" ref={list}>
      {ARTICLES.map((article) => (
        <li key={article.slug}>
          {/* It leads nowhere yet: here it has a link all the same, so that the keyboard finds it */}
          <Card article={{ ...article, href: '#' }} words={WORDS} soon isOpen={open.includes(article.slug)} onTurn={() => turn(article.slug)} />
        </li>
      ))}
    </ul>
  );
}
