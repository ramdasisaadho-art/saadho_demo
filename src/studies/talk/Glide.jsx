import { Component } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { bring, isInSight, lineIn } from '#components/talks/read/readingRoom.js';
import { under } from '../talks/settle.js';

const topOf = (el) => el.getBoundingClientRect().top;
/** Whether a passage's name is clear of what is taken over the lines: the header, a film that stays. */
const isUncovered = (passage) => topOf(passage) > parseFloat(getComputedStyle(passage).scrollMarginTop) - 8;
/** The cut over a passage's text while it unfolds: its foot only, for the signs beside it stand out of it. */
const cut = (px) => `inset(-8px -60px ${px}px)`;

/**
 * Whatever passages fold and unfold in one change, it is one movement, and what the reader looks at stays where
 * it is. The layout changes at once; in the same frame the page is scrolled by as much as that moved the reader's
 * place, and everything else glides from where it was seen (transform, clip-path). Turned on the way, it goes on
 * from where it is.
 * A class, for only a class is told before the page changes (getSnapshotBeforeUpdate).
 *
 * view: what the list's layout depends on, a new object when that changes
 * list: a ref to the list; its children are the passages, their text marked data-text, their thread data-thread
 * head: a ref to what stands over it;  film: a ref to the film's place, which stays in sight
 * aim:  a ref, where the change is to leave the reader: { passage } they pressed, { foot } it was what stands under
 *       the list, { line } to bring them to if it isn't in sight, { back } to where they were before they looked for
 *       a word. Here it becomes { gone }, the line that is done with
 */
export class Glide extends Component {
  running = [];
  // Where the reader was as they began to look for a word
  place = null;

  getSnapshotBeforeUpdate({ view }) {
    return view && view !== this.props.view ? this.measure() : null;
  }

  componentDidUpdate(before, _, was) {
    if (was && this.props.list.current) this.settle(was, before.view);
  }

  componentWillUnmount() {
    this.stop();
  }

  render() {
    return this.props.children;
  }

  measure() {
    const list = this.props.list.current;
    const passages = [...list.children];
    const texts = new Map(
      passages.map((passage) => {
        const text = passage.querySelector('[data-text]');
        const { clipPath, opacity, display } = getComputedStyle(text);
        const hidden = parseFloat(clipPath.match(/-?[\d.]+px/g)?.[2] ?? 0);
        return [text, display === 'none' ? { seen: 0, light: 0 } : { seen: text.offsetHeight - hidden, light: Number(opacity) }];
      }),
    );
    return {
      list,
      texts,
      // The film too: at the page's end it is pushed out of the place it stays in
      tops: new Map([this.stays(), this.props.head.current, ...passages, ...under(list)].filter(Boolean).map((el) => [el, topOf(el)])),
      ends: passages.map((passage) => passage.getBoundingClientRect().bottom),
      threads: new Map(passages.map((passage) => [passage, passage.querySelector('[data-thread]').getBoundingClientRect().height])),
    };
  }

  /** The film, or it and what it is about, where that stays in sight. */
  stays() {
    const film = this.props.film.current;
    return [film, film.parentElement].find((el) => getComputedStyle(el).position === 'sticky');
  }

  stop() {
    this.running.forEach((motion) => motion.cancel());
    this.running = [];
    this.props.list.current?.querySelectorAll('[data-folding]').forEach((text) => delete text.dataset.folding);
  }

  settle(was, before) {
    const { list, aim } = this.props;
    const passages = [...list.current.children];
    const isOther = was.list !== list.current;
    this.stop();
    const { line } = aim.current;
    this.keep(was, before, passages, isOther);
    if (line !== undefined) {
      const said = lineIn(list.current, line);
      // Its passage's first line comes with the name over it
      const to = said?.closest('p').previousElementSibling || said?.previousElementSibling ? said : said?.closest('li');
      if (to && !(isInSight(to, 0.8) && (to === said || isUncovered(to)))) bring(to, { atOnce: true });
    }
    aim.current = { gone: line };

    const texts = passages.map((passage) => passage.querySelector('[data-text]'));
    const opens = texts.filter((text) => text.offsetHeight && !isOther && was.texts.get(text).seen < text.offsetHeight);
    const folds = texts.filter((text) => !text.offsetHeight && !isOther && was.texts.get(text).seen > 0);
    const light = (text, to, options) => text.animate({ opacity: [was.texts.get(text).light, to] }, { easing: token('--ease-tone'), fill: 'both', ...options });

    if (prefersReducedMotion()) {
      this.running = opens.map((text) => light(text, 1, { duration: ms('--dur-slow') }));
      return;
    }
    // As a sheet: slower to unfold than to fold, and both together at the pace of the slower
    const isFold = !opens.length && folds.length > 0;
    const pace = { duration: ms(isFold ? '--dur-fold' : '--dur-unfold'), easing: token(isFold ? '--ease-fold' : '--ease-unfold'), fill: 'both' };
    const motions = [];
    for (const [el, top] of was.tops) {
      if (!el.isConnected) continue;
      const now = topOf(el);
      const inSight = Math.min(now, top) < window.innerHeight && Math.max(now, top) + el.offsetHeight > 0;
      if (Math.abs(top - now) >= 0.5 && inSight) motions.push(el.animate({ transform: [`translateY(${top - now}px)`, 'none'] }, pace));
    }
    for (const text of opens) {
      const { seen, light: from } = was.texts.get(text);
      motions.push(text.animate({ clipPath: [cut(text.offsetHeight - seen), cut(0)] }, pace), light(text, 1, { duration: ms('--dur-slow'), delay: from ? 0 : 80 }));
    }
    for (const text of folds) {
      text.dataset.folding = '';
      const { seen } = was.texts.get(text);
      motions.push(text.animate({ clipPath: [cut(text.offsetHeight - seen), cut(text.offsetHeight)] }, pace), light(text, 0, { duration: pace.duration * 0.6 }));
    }
    for (const [passage, height] of was.threads) {
      if (!passage.isConnected) continue;
      const thread = passage.querySelector('[data-thread]');
      if (Math.abs(thread.offsetHeight - height) >= 1) motions.push(thread.animate({ transform: [`scaleY(${height / thread.offsetHeight})`, 'none'] }, pace));
    }
    this.running = motions;
    Promise.all(motions.map((motion) => motion.finished)).then(
      () => this.running === motions && this.stop(),
      () => {}, // turned on the way
    );
  }

  /** The reader's place on the screen stays: the page is scrolled by what the change moved it. */
  keep(was, before, passages, isOther) {
    const { aim, view, list } = this.props;
    const { scrollMarginTop, scrollMarginBottom } = getComputedStyle(passages[0]);
    const highest = parseFloat(scrollMarginTop);
    const lowest = window.innerHeight - parseFloat(scrollMarginBottom);
    const old = [...was.list.children];
    const isHere = (i) => i >= 0 && was.tops.get(old[i]) > highest - 8 && was.tops.get(old[i]) < lowest;
    const inView = was.ends.findIndex((end) => end > highest + 24);
    const begins = view.found && !before.found;
    if (begins) this.place = { at: inView, top: was.tops.get(old[inView]) };
    const place = aim.current.back && !isOther ? this.place : null;
    // What they pressed; what opens by itself; else the first of what they see
    const opened = isOther ? undefined : view.opens.find((i) => !before.opens.includes(i) && isHere(i));
    let at = place?.at ?? aim.current.passage ?? opened ?? (view.found && isHere(0) ? 0 : inView);
    let top = place?.top ?? was.tops.get(old[at]);
    // Looking for a word, they see where it is said from the first passage on
    if (begins && was.tops.get(old[0]) < highest) {
      at = 0;
      top = highest;
    }
    if (at < 0) return;
    // One that folds to its name, from further down in it: the name comes into sight
    const folds = !place && before.opens.includes(at) && !view.opens.includes(at);
    const to = folds ? Math.max(top, highest) : top;
    // In the other language it is the passage of the same time
    const now = isOther ? passages[view.passages.findLastIndex((passage) => passage.at <= before.passages[at].at + 8)] : passages[at];
    if (!now) return;
    // All of them fold by a press under them: so they are all seen over it
    const foot = aim.current.foot && list.current.nextElementSibling;
    let by = foot ? topOf(foot) - was.tops.get(foot) : topOf(now) - to;
    // Not so far up that the film would leave the place it stays in
    const stays = this.stays();
    if (by < 0 && stays) {
      const begins = topOf(stays.parentElement) - parseFloat(getComputedStyle(stays).top);
      by = Math.min(0, Math.max(by, begins));
    }
    window.scrollBy({ top: by, behavior: 'instant' });
  }
}
