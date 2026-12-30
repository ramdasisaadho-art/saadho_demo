import { useRef } from 'react';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import embrace from '#assets/photos/seva/sadhana-embrace.jpg';
import { studyPhoto } from '../photos.js';
import { patternsOf } from './patternsOf.js';
import garden from './pictures/garden.webp?url';
import { useMist } from './useMist.js';
import { useShorter } from './useShorter.js';
import { useThrough } from './useThrough.js';
import './scene-misted.css';

const PHOTO = studyPhoto('sadhana-embrace', embrace);
const PICTURES = { '--misted-photo': `url("${PHOTO.src}")`, '--misted-garden': `url("${garden}")` };

/** A line as it is written on wet glass: from the foot of its last letter a drop runs down. */
function Wet({ children }) {
  const [, before, word, mark] = children.match(/^(.*?)([^ ]+?)([,.]?)$/s);
  return (
    <>
      {before}
      <span className="scene-misted__last">{word}<span className="scene-misted__drop" />{mark}</span>
    </>
  );
}

/** The patterns, a line each. They are there twice, one upon the other: on the glass, as text, and `inMist`, only to be seen. */
function Lines({ patterns, inMist }) {
  return (
    <p className={cx('scene-misted__lines', inMist && 'scene-misted__lines--mist')} aria-hidden={inMist}>
      {patterns.map((pattern, i) => (
        <span key={pattern} className="scene-misted__line" style={{ '--gone': `var(--gone-${i + 1}, 0)` }}>
          <span className="scene-misted__letters t-display">{inMist ? <Wet>{pattern}</Wet> : pattern}</span>{' '}
        </span>
      ))}
    </p>
  );
}

/**
 * People behind misted glass, and on the mist the old patterns, written as with a finger: each letter is a clear place, through which one sees the photograph.
 * As one scrolls the mist clears round one pattern after another, and what was written goes with it; under it the word is left, small and light. Then the whole
 * pane is clear, and they smile. Meanwhile the section stays in the window for a short stretch. This is seen once, on the way down: what is clear stays clear,
 * and once all is, the stretch is gone too.
 * steps: its four paragraphs; the second names the patterns. The photograph is the study's own, not the page's
 */
export function SceneMisted({ id, eyebrow, title, steps }) {
  const [first, second, third, last] = steps;
  const { lead, patterns } = patternsOf(second);
  const track = useRef(null);
  const pane = useRef(null);
  useThrough(pane);
  useShorter(track, useMist(track, pane));

  return (
    <section className="scene-misted" id={id} aria-labelledby={headingId(id)} style={PICTURES} ref={track}>
      <div className="scene-misted__stays">
        <div className="scene-misted__pane" ref={pane}>
          <div className="scene-misted__scene">
            <img className="scene-misted__garden" src={garden} alt="" />
            <Photo className="scene-misted__photo" photo={PHOTO} />
            <div className="scene-misted__shade" />
          </div>

          <div className="scene-misted__words">
            <p className="scene-misted__eyebrow t-label">{eyebrow}</p>
            <h2 className="t-title" id={headingId(id)}>{title}</h2>
            <p className="scene-misted__first t-body">{first}</p>
            <p className="scene-misted__lead t-body">{lead}</p>
          </div>
          <div className="scene-misted__low">
            <Lines patterns={patterns} />
          </div>

          <div className="scene-misted__scene">
            <div className="scene-misted__mist"><Lines patterns={patterns} inMist /></div>
            <div className="scene-misted__coming" />
          </div>
          <div className="scene-misted__paper" />
        </div>
        <div className="scene-misted__breath" />

        <div className="container scene-misted__rest">
          <p className="scene-misted__third t-body">{third}</p>
          <p className="t-statement-m">{last}</p>
        </div>
      </div>
    </section>
  );
}
