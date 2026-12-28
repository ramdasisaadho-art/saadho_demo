import { Fragment, useMemo, useRef } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { DoorButton } from '#components/talks/about/DoorButton.jsx';
import { SubjectsInLine } from '#components/talks/about/SubjectsInLine.jsx';
import { TalkTools } from '#components/talks/about/TalkTools.jsx';
import { useSaidOnce } from '#components/talks/about/useSaidOnce.js';
import { useSpeaks } from '#components/talks/about/useSpeaks.js';
import { Passing } from '#components/talks/read/Passing.jsx';
import { cx } from '#lib/cx.js';
import { dayOf, langOf } from '#lib/talks/tell.js';
import { leavesOf } from './leavesOf.js';
import './turns.css';
import './about-told.css';

/** One paragraph that tells all of it, in one letter: the title runs on into what the talk is about. As he speaks the same
    paragraph is his: a few sentences stand in it, and the light goes from one to the next. Given: components/talks/about/README.md */
export function AboutTold({ talk, tags, base, words, tools, film, read }) {
  const speaks = useSpeaks(film) && Boolean(read);
  const { about } = words;
  return (
    <div className={cx('about-told', speaks && 'is-speaking', !read && 'has-no-door')}>
      <div className="turns turns--rest">
        <div className="about-told__all t-heading" data-yields>
          <h1 className="about-told__title" lang={langOf(talk.title)}>{talk.title}</h1>
          {[talk.subtitle, talk.summary].filter(Boolean).map((one) => (
            <Fragment key={one}>
              {' '}
              <Ornament name="flame" className="about-told__mark" />{' '}
              <p lang={langOf(one)}>{one}</p>
            </Fragment>
          ))}
        </div>
      </div>
      <div className="about-told__foot">
        {read?.(ToldDoor)}
        <TalkTools {...tools} className="about-told__tools" />
      </div>
      <p className="about-told__day t-meta" data-yields>
        {dayOf(talk.published)}, {about[talk.language]}, {about.on} <SubjectsInLine tags={tags} base={base} between=", " last={` ${about.and} `} />
      </p>
    </div>
  );
}

AboutTold.root = 'about-told-page';

function ToldDoor({ said, lang, sentences: { pieces, now }, film, isGone, ...button }) {
  const place = useRef(null);
  useSaidOnce(place, film, isGone);
  const leaves = useMemo(() => pieces && leavesOf(pieces), [pieces]);
  const [from, to] = leaves?.[now] ?? [0, 0];
  return (
    <div className={cx('told-door', isGone && 'is-gone')}>
      <div className="turns turns--voice" ref={place} data-yields>
        <div>
          <Passing name={`${lang} ${from}`} className="told-door__leaf t-heading" lang={lang}>
            {leaves
              ? pieces.slice(from, to).map(({ at, text }, i) => (
                  <span key={at} className={cx('told-door__one', from + i === now && 'is-now')}>
                    {text}{' '}
                  </span>
                ))
              : said.text}
          </Passing>
        </div>
      </div>
      <DoorButton {...button} />
    </div>
  );
}
