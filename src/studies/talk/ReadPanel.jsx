import { useEffect, useId, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Tabs } from '#components/Tabs.jsx';
import { cx } from '#lib/cx.js';
import { FindIn } from '#components/talks/read/FindIn.jsx';
import { SaidLines } from '#components/talks/read/SaidLines.jsx';
import { ToNow } from './ToNow.jsx';
import { useInSight } from './useInSight.js';
import './read-panel.css';

/**
 * Reading what is said, on a paper that opens under its title: the page's own design of it (README.md says
 * what it is given).
 */
export function ReadPanel(given) {
  const { words, text, film, find, asked, share, page } = given;
  const id = useId();
  const [chosen, setOpen] = useState(null);
  const isOpen = chosen ?? Boolean(asked);
  const isFinding = isOpen && find.isOpen;

  const { wake } = text;
  useEffect(() => {
    if (isOpen) wake();
  }, [isOpen, wake]);

  const list = useRef(null);
  const { isAway, back } = useInSight(list, given, { isOpen, begins: Boolean(asked) });

  return (
    <section className={cx('read-panel', isOpen ? 'is-open' : 'is-shut', chosen === null && 'is-at-once')} aria-labelledby={`${id}-title`}>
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
        <div className="read-panel__text">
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
      {isOpen && <ToNow isOn={isAway} words={words} page={page} onClick={back} />}
    </section>
  );
}

/** The class it puts on the page, for how the page is laid out around it. */
ReadPanel.root = 'read-panel-page';
