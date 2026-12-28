import { useLayoutEffect, useRef, useState } from 'react';
import { IsLarge } from '#sections/Articles/card/BlogCard.jsx';
import { THREE_ARTICLES } from './threeArticles.js';
import './opening-cards.css';

const WORDS = { minutes: 'min', inShort: 'In short', close: 'Close', read: 'Read the article' };

/**
 * The same three articles on the cards of one design, in a row.
 * isOpen: the playground asks for an open one: the first is, if none is yet; 'all': every one;  go: tells it what a press has done
 * oneAtATime: they would lie over each other
 * isLarge: the first alone, laid wide, as it begins the articles' page
 */
export function OpeningCards({ Card, isOpen = false, go, oneAtATime = false, isLarge = false }) {
  const [open, setOpen] = useState([]);
  useLayoutEffect(() => {
    setOpen((now) => (isOpen === 'all' ? THREE_ARTICLES.map(({ slug }) => slug) : isOpen ? (now.length ? now : [THREE_ARTICLES[0].slug]) : []));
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
    <ul className="opening-cards" ref={list} data-large={isLarge || undefined}>
      {(isLarge ? THREE_ARTICLES.slice(0, 1) : THREE_ARTICLES).map((article) => (
        <li key={article.slug}>
          {/* It leads nowhere yet: here it has a link all the same, so that the keyboard finds it */}
          <IsLarge value={isLarge}>
            <Card article={{ ...article, href: '#' }} words={WORDS} soon isOpen={open.includes(article.slug)} onTurn={() => turn(article.slug)} />
          </IsLarge>
        </li>
      ))}
    </ul>
  );
}
