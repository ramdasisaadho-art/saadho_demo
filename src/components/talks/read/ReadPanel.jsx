import { useEffect, useId, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Tabs } from '#components/Tabs.jsx';
import { useMediaQuery } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { FindIn } from './FindIn.jsx';
import { SaidLines } from './SaidLines.jsx';
import { useInSight } from './useInSight.js';
import './read-panel.css';

/** Where the paper stands beside the film, and lies open from the first (read-panel.css). */
const BESIDE = '(min-width: 860px)';

/**
 * Reading what is said, on a paper that opens under its title: the page's own design of it (README.md says
 * what it is given). Beside the film it is open from the first and scrolls by itself; under it, it opens when
 * asked, and the film stays in sight over it.
 */
export function ReadPanel(given) {
  const { words, text, film, find, asked, share } = given;
  const id = useId();
  const isBeside = useMediaQuery(BESIDE);
  const [chosen, setOpen] = useState(null);
  const isOpen = chosen ?? (isBeside || Boolean(asked));
  const isFinding = isOpen && find.isOpen;

  const { wake } = text;
  useEffect(() => {
    if (isOpen) wake();
  }, [isOpen, wake]);

  const list = useRef(null);
  const { isAway, back } = useInSight(list, given, { isOpen, begins: isBeside || Boolean(asked) });

  return (
    <section className={cx('read-panel', chosen !== null || asked ? (isOpen ? 'is-open' : 'is-shut') : 'is-free', chosen === null && 'is-at-once')} aria-labelledby={`${id}-title`}>
      <div className="read-panel__head">
        <h2 className="read-panel__title t-heading" id={`${id}-title`} data-yields hidden={isFinding}>
          <button type="button" className="read-panel__fold" aria-expanded={isOpen} aria-controls={`${id}-text`} onClick={() => setOpen(!isOpen)}>
            <span>{words.title}</span>
            <PenIcon name="down" className="read-panel__sign" />
          </button>
        </h2>
        {isFinding ? (
          <FindIn words={words} find={find} />
        ) : (
          <button type="button" className="read-panel__find t-meta" data-yields ref={find.button} onClick={find.open} inert={!isOpen}>
            <PenIcon name="search" />
            <span>{words.find}</span>
          </button>
        )}
      </div>
      <div className="read-panel__paper" id={`${id}-text`}>
        <div className="read-panel__text" data-reading-pane>
          <Tabs
            className="read-panel__languages"
            label={words.readIn}
            items={text.languages.map(({ key, name }) => ({ id: key, label: name }))}
            value={text.language}
            onChange={(key) => text.languages.find((one) => one.key === key).choose()}
          >
            <p className="read-panel__note t-meta" data-yields>
              {words.press}
              {text.isRaw && ` ${words.raw}`}
            </p>
            {text.lines ? <SaidLines key={text.language} ref={list} {...{ words, text, film, find, share }} /> : text.built}
          </Tabs>
        </div>
      </div>
      {isAway && (
        <button type="button" className="read-panel__back t-body-s arrive" onClick={back}>
          {words.toNow}
        </button>
      )}
    </section>
  );
}

/** The class it puts on the page, for how the page is laid out around it. */
ReadPanel.root = 'read-panel-page';
