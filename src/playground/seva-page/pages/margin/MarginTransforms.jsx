import { useEffect } from 'react';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { watchTheWayOver } from '#components/talks/wayOver.js';
import { TALK } from '../../given/Video.jsx';
import { MarginPart } from './MarginPart.jsx';
import './margin-transforms.css';

/** How seva transforms you: the six points as running text, each by its first words. The talk they are from is a small picture in the margin, which leads to its page
    and becomes the video there. words: `transforms` */
export function MarginTransforms({ words: { eyebrow, heading, intro, items, video } }) {
  useEffect(watchTheWayOver, []);
  return (
    <MarginPart id="transforms" eyebrow={eyebrow} heading={heading} stroke={1} className="seva-margin-transforms" beside={<Talk {...video} />}>
      <p>{intro}</p>
      {items.map(({ title, text }) => (
        <p key={title}>
          <strong className="seva-margin-transforms__first">{title}.</strong> {text}
        </p>
      ))}
    </MarginPart>
  );
}

const Talk = ({ watch, title, href }) => (
  <a className="seva-margin-talk" href={href} data-next>
    <TalkStill talk={TALK} className="seva-margin-talk__still">
      <span className="seva-margin-talk__sign"><PlayIcon /></span>
    </TalkStill>
    <span className="seva-margin-talk__watch t-label">{watch}</span>
    <span className="seva-margin-talk__title t-body-s">{title}</span>
  </a>
);
