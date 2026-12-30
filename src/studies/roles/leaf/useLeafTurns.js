import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { under } from '#lib/around.js';
import { glide, howItGoes } from '#lib/glide.js';
import { afterTransitions, onceDone, prefersReducedMotion, px } from '#lib/motion.js';

const boxOf = (el) => el.getBoundingClientRect();
/** As far as this over the window and under it, in px, something may still be seen of the paper: its corners and its shadow. */
const BEYOND = 60;
/** By this its movements are known again. */
const WAY = 'leaf-turns';
/** The part of a box that is on the screen: what is further away need not travel. */
export const inWindow = ({ top, right, bottom, left }) => ({
  top: Math.max(top, -BEYOND),
  right,
  bottom: Math.max(Math.min(bottom, window.innerHeight + BEYOND), -BEYOND),
  left,
});

/**
 * Which role lies on the leaf and which half of it, "role" or "requirements", and how it turns to another: the old words lift away and the new
 * ones rise (leaf-paper.css), the line with the tabs glides to where it is now, and the paper grows or shrinks to what is on it, with all that
 * is under it on the page. The new words begin at their beginning, however deep one was in the old: a role under the header, its half under the
 * tabs. Beside the list it is the leaf that moves for that, and the page and the list stay where they are; by itself, the page.
 * count:    how many roles there are
 * leaf, side:  refs to the leaf and to what stands beside it;  columns: useColumnsInSight's
 * isBeside():  whether both are on the screen
 * Returns { at, tab, was, lay(i), ask(i), choose(tab) }
 *   was       { at, tab }: what is leaving, or null
 *   lay(i)    the role is on it at once;  ask(i): the leaf turns to it, or shows its beginning, if it is the same;  choose(tab): to its other half
 */
export function useLeafTurns(count, { leaf, side, columns, isBeside }) {
  const [state, setState] = useState({ at: 0, tab: 'role', was: null });
  // Content may come with fewer roles than there were
  const at = Math.min(state.at, count - 1);
  const { tab, was } = state;

  // What has left is not laid out any more
  useEffect(() => {
    if (!was) return undefined;
    return onceDone(afterTransitions(leaf.current, (one) => one.transitionProperty === 'opacity'), () => setState((now) => ({ ...now, was: null })));
  }, [was, leaf]);

  /** What is to be read begins in sight: the role, or, if it is the same, its half. */
  const begin = (isNew) => {
    const paper = leaf.current;
    const one = isNew ? paper : lineOf(paper);
    const over = Math.min(0, boxOf(one).top - px('scroll-margin-top', one));
    if (isBeside()) columns.move(paper, -over);
    else pageTo(paper, over);
  };
  /** The page and what stands beside the leaf stay where they are, or glide. */
  const move = (things, change) => {
    if (isBeside()) columns.hold(side.current);
    glide([...things, ...(isBeside() ? [side.current] : []), ...under(leaf.current)], change);
  };
  const turn = (to) => {
    const seen = look(leaf.current);
    move([], () => {
      flushSync(() => setState({ ...to, was: { at, tab } }));
      columns.measure();
      begin(to.at !== at);
    });
    turns(leaf.current, seen);
  };

  return {
    at,
    tab,
    was: was && { ...was, at: Math.min(was.at, count - 1) },
    lay: (i) => setState({ at: i, tab: 'role', was: null }),
    ask: (i) => (i === at ? move([leaf.current], () => begin(true)) : turn({ at: i, tab: 'role' })),
    choose: (name) => name !== tab && turn({ at, tab: name }),
  };
}

const lineOf = (leaf) => leaf.querySelector('.roles-leaf-paper__line');

/** The page goes back by so much, and further as far as the leaf fills the screen, if it is short. */
function pageTo(leaf, over) {
  const { top, bottom } = boxOf(leaf);
  const lacks = window.innerHeight - px('scroll-margin-bottom', leaf) - (bottom - over);
  const further = Math.max(0, Math.min(lacks, px('scroll-margin-top', leaf) - (top - over)));
  window.scrollBy({ top: over - further, behavior: 'instant' });
}

/** All of the leaf that moves as it turns, and where it is seen now. */
function look(leaf) {
  const line = lineOf(leaf);
  const [head, half] = ['head', 'half'].map((name) => leaf.querySelector(`.roles-leaf-paper__${name}[data-state="asked"]`));
  const bars = [line.querySelector('[role="tablist"]'), leaf.querySelector('.roles-leaf-paper__foot')];
  const { top, right, bottom, left } = boxOf(leaf);
  const paper = getComputedStyle(leaf, '::before');
  return {
    head: boxOf(head).top,
    half: boxOf(half).top,
    bars: bars.map((el) => boxOf(el).top),
    paper: inWindow({ top: top + parseFloat(paper.top), right, bottom: bottom - parseFloat(paper.bottom), left }),
  };
}

/** It goes on from there. */
function turns(leaf, was) {
  // What leaves stays where one was reading it
  const put = (name, to) => leaf.style.setProperty(name, `${to}px`);
  put('--leaf-head-was', was.head - boxOf(leaf.querySelector('.roles-leaf-paper__heads')).top);
  put('--leaf-half-was', was.half - boxOf(leaf.querySelector('.roles-leaf-paper__halves')).top);
  if (prefersReducedMotion()) return;
  const line = lineOf(leaf);
  // Turned again in the midst of it: the last way is over
  leaf.getAnimations({ subtree: true }).forEach((one) => one.id === WAY && one.cancel());
  const how = { ...howItGoes('--dur-unfold'), id: WAY };
  const bars = [line.querySelector('[role="tablist"]'), leaf.querySelector('.roles-leaf-paper__foot')];
  bars.forEach((el, i) => {
    const by = was.bars[i] - boxOf(el).top;
    if (Math.abs(by) < 0.5) return;
    const way = { transform: [`translateY(${by}px)`, 'none'] };
    el.animate(way, how);
    // The paper under the tabs
    if (i === 0) line.animate(way, { ...how, pseudoElement: '::before' });
  });
  const now = boxOf(leaf);
  const to = inWindow(now);
  leaf.animate(
    { top: [was.paper.top, to.top].map((y) => `${y - now.top}px`), bottom: [was.paper.bottom, to.bottom].map((y) => `${now.bottom - y}px`) },
    { ...how, pseudoElement: '::before' },
  );
  // No word lies beside the paper on the way, nor what is under Apply on a phone
  const { bottom, left } = boxOf(line);
  line.animate(
    { clipPath: [was.paper.bottom, to.bottom].map((y) => `inset(-100vh ${now.left - left}px ${bottom - y}px round 0 0 var(--r-lg) var(--r-lg))`) },
    how,
  );
}
