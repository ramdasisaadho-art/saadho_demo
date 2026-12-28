import { useEffect, useLayoutEffect, useState } from 'react';

/*
  What the designs of an article's first paragraph take hold of (StartPart.jsx): its first letter, its first words, its words one by one.
  They are only put into spans, and taken out of them again: what is read aloud, found and copied stays the words as they are written.
*/

/** A letter of Devanagari is a piece: consonants joined to the last, and every sign on it. */
const HINDI = /^(?:[\u0915-\u0939\u0958-\u095f]\u093c?\u094d\u200d?)*[\u0904-\u0939\u0958-\u0961][\u093c\u093e-\u094c\u0900-\u0903\u0962\u0963]*/u;
/** A quotation mark or a bracket before the first letter. */
const OPENS = /^[“”‘’"'«(\[]*/u;

/** What a text begins with: { before: “, letter: E, with a figure all of it, alone: it is a word by itself (I, A) }, or null. */
export function firstOf(text) {
  const [before] = text.match(OPENS);
  const from = text.slice(before.length);
  const [letter] = from.match(HINDI) ?? from.match(/^\p{N}+/u) ?? from.match(/^\p{L}\p{M}*/u) ?? [];
  return letter ? { before, letter, alone: /^\s/.test(from.slice(letter.length)) } : null;
}

/** How long the words are that begin it: to the first pause, if that comes soon; else some three words. */
export function wordsLength(text) {
  const pause = text.search(/[,;:.!?।—–]/u);
  if (pause > 7 && pause < 30) return pause;
  let end = 0;
  for (const { index } of text.matchAll(/\s|$/gu)) {
    end = index;
    if (end >= 14) break;
  }
  // They don't end with a small word that leads on ("900 years ago a")
  return text.slice(0, end).replace(/\s+[a-z]{1,2}$/i, '').length;
}

const textsOf = (el) => {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, (node) => (node.parentElement.closest('.article-start, script, style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT));
  const all = [];
  while (walker.nextNode()) if (walker.currentNode.data.trim()) all.push(walker.currentNode);
  return all;
};

/** Puts a piece of a text into a span of its own. */
function wrap(node, from, to, className) {
  const piece = from ? node.splitText(from) : node;
  if (to - from < piece.length) piece.splitText(to - from);
  const span = document.createElement('span');
  span.className = className;
  piece.replaceWith(span);
  span.append(piece);
  return span;
}

/** Takes the spans away again, and the text is in one piece as it was. */
function unwrap(spans) {
  for (const span of spans) {
    const home = span.parentNode;
    span.replaceWith(...span.childNodes);
    home?.normalize();
  }
}

/** The paragraph is of this design, and what `take` puts into spans stays so, as long as the design is there. take: (its first text) => [spans] */
export function useTaken(paragraph, className, take) {
  useLayoutEffect(() => {
    const spans = take ? take(textsOf(paragraph)) : [];
    paragraph.classList.add(className);
    return () => {
      paragraph.classList.remove(className);
      unwrap(spans);
    };
    // `take` is the design's own, always the same
  }, [paragraph]);
}

/** The first letter, which stands drawn beside its paragraph: in the text it takes no room. */
export function takeLetter([first]) {
  const lead = first.data.length - first.data.trimStart().length;
  const begins = firstOf(first.data.trimStart());
  return begins ? [wrap(first, 0, lead + begins.before.length + begins.letter.length + (begins.alone ? 1 : 0), 'article-start__plain')] : [];
}

/** The first words. */
export const takeWords = ([first]) => [wrap(first, 0, wordsLength(first.data), 'article-start__words')];

/** Words one by one, as many as `count(of all)` says, each with how far along it is, 0 to 1, in --at. */
export const takeEach = (count) => (texts) => {
  const all = texts.reduce((n, { data }) => n + (data.match(/\S+/gu)?.length ?? 0), 0);
  const most = count(all);
  const spans = [];
  for (const text of texts) {
    let rest = text;
    while (spans.length < most) {
      const word = rest.data.match(/\S+\s?/u);
      if (!word) break;
      const span = wrap(rest, word.index, word.index + word[0].length, 'article-start__word');
      span.style.setProperty('--at', (spans.length / most).toFixed(3));
      spans.push(span);
      if (span.nextSibling?.nodeType !== Node.TEXT_NODE) break;
      rest = span.nextSibling;
    }
  }
  return spans;
};

/** What a paragraph begins with (firstOf), read once. */
export const useFirst = (paragraph) => useState(() => firstOf(paragraph.textContent.trimStart()))[0];

/** Calls back once, and whenever the paragraph is another width, or its letters are others. */
export function useShapeOf(paragraph, tell) {
  useEffect(() => {
    let last;
    const look = () => {
      const { fontSize, lineHeight, fontFamily } = getComputedStyle(paragraph);
      const now = [paragraph.parentElement.clientWidth, window.innerWidth, fontSize, lineHeight, fontFamily].join();
      if (now !== last) tell();
      last = now;
    };
    const seen = new ResizeObserver(look);
    seen.observe(paragraph);
    return () => seen.disconnect();
  }, [paragraph, tell]);
}
