import { Component, createRef } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/*
  What moves on the board when something changes: a line glides to its new place, one that has gone fades where it was, and a task
  that has gone to another tab is seen going there. Whatever is to move says so, data-moves="line load-more".
*/

/** How small a task is as it reaches its tab. */
const SMALL = 0.16;
const LINE = 'line ';
const TASK = 'task ';

const placesOf = (root) => new Map([...root.querySelectorAll('[data-moves]')].map((el) => [el.dataset.moves, { el, box: el.getBoundingClientRect() }]));

/** What React has taken off the page, for as long as it takes to go: it stands where it stood, and is of no use. */
function stay(root, { el, box }) {
  el.removeAttribute('data-moves');
  el.inert = true;
  el.classList.add('is-going');
  // Put on the page again, it doesn't arrive again (base.css)
  el.dataset.arrived = 'still';
  Object.assign(el.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
  root.append(el);
  return el;
}

/**
 * The board's frame. scene: the tab on show; from one to another nothing travels.
 * goesTo(name): the tab a task is in by now, if there is such a task
 */
export class Moves extends Component {
  root = createRef();

  getSnapshotBeforeUpdate() {
    return placesOf(this.root.current);
  }

  componentDidUpdate({ scene }, _, was) {
    const root = this.root.current;
    const now = placesOf(root);
    if (scene !== this.props.scene) return;
    const soft = { duration: ms('--dur-slow'), easing: token('--ease') };
    const isStill = prefersReducedMotion();
    for (const [key, one] of was) {
      const there = now.get(key);
      if (there) {
        const by = one.box.top - there.box.top;
        if (key.startsWith(LINE) && Math.abs(by) > 0.5 && !isStill) there.el.animate({ transform: [`translateY(${by}px)`, 'none'] }, soft);
      } else if (key.startsWith(LINE)) {
        const gone = stay(root, one);
        gone.animate({ opacity: [1, 0] }, { duration: ms('--dur'), easing: token('--ease-tone'), fill: 'forwards' }).finished.finally(() => gone.remove());
      } else if (key.startsWith(TASK)) {
        const to = this.props.goesTo(key.slice(TASK.length));
        const tab = to !== this.props.scene && root.querySelector(`[data-tab="${to}"]`);
        if (tab) this.carry(one, tab, isStill);
      }
    }
    for (const [key, { el }] of now) {
      if (!was.has(key) && key.startsWith(LINE)) el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
    }
  }

  /** Takes a task to its tab, whose number answers as it comes. */
  carry(one, tab, isStill) {
    const root = this.root.current;
    const gone = stay(root, one);
    const { left, top, width } = tab.getBoundingClientRect();
    const by = `translate(${left + width / 2 - one.box.left - (one.box.width * SMALL) / 2}px, ${top - one.box.top}px) scale(${SMALL})`;
    const way = gone.animate(
      isStill ? { opacity: [1, 0] } : [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: 0.7 }, { transform: by, opacity: 0 }],
      { duration: ms(isStill ? '--dur' : '--dur-unfold'), easing: token(isStill ? '--ease-tone' : '--ease-unfold'), fill: 'forwards' },
    );
    // The next one comes up once this is out of its way
    root.querySelector('.task:not(.is-going) > .task__all')?.animate({ opacity: [0, 1] }, { delay: ms('--dur-unfold') / 2, duration: ms('--dur-slow'), easing: token('--ease-tone'), fill: 'backwards' });
    root.dataset.carries = '';
    way.finished.finally(() => {
      gone.remove();
      delete root.dataset.carries;
      tab.classList.remove('is-answering');
      // Begun anew, where another came just before
      tab.getBoundingClientRect();
      tab.classList.add('is-answering');
    });
  }

  render() {
    const { className, children } = this.props;
    return <div className={className} ref={this.root}>{children}</div>;
  }
}
