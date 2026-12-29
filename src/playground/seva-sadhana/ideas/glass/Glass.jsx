import { useRef, useState } from 'react';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { useArrival, useNear } from '#lib/hooks.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { patternsOf } from '../../given/patternsOf.js';
import { photoOf } from '../../given/section.js';
import garden from './pictures/garden.webp?url';
import { useThrough } from './useThrough.js';
import './glass.css';

const PHOTO = photoOf('sadhana-embrace');
const PICTURES = { '--glass-photo': `url("${PHOTO.src}")`, '--glass-garden': `url("${garden}")` };

/** Words written on wet glass: from the foot of the last letter a drop runs down. */
function Wet({ children }) {
  const [, before, word, mark] = children.match(/^(.*?)([^ ]+?)([,.]?)$/s);
  return (
    <>
      {before}
      <span className="glass__last">{word}<span className="glass__drop" />{mark}</span>
    </>
  );
}

/**
 * People behind misted glass, and on the mist the old patterns, written as with a finger: each letter is a clear place, through which one sees the photograph.
 * A press on a pattern clears the mist round its line, and the word stays there, small and light; another lets the mist come back. Once all are clear, so is
 * the whole pane. The words are the page's text, in its order, and all are there without a press.
 */
export default function Glass({ id, eyebrow, title, steps }) {
  const [first, second, third, last] = steps;
  const { lead, patterns } = patternsOf(second);
  const [clear, setClear] = useState(() => patterns.map(() => false));
  const pane = useRef(null);
  const written = useRef(null);
  const { arrived, still } = useArrival(written);
  const isNear = useNear(pane);
  useThrough(pane);

  const count = clear.filter(Boolean).length;
  const turn = (i) => setClear((now) => now.map((one, at) => (at === i ? !one : one)));

  return (
    <section className="glass" id={id} aria-labelledby={headingId(id)} style={PICTURES}>
      <div
        className={cx('glass__pane', count === patterns.length && 'is-clear', !arrived && 'is-bare', arrived && !still && 'is-writing', isNear && 'is-near')}
        ref={pane}
        style={{ '--count': count / patterns.length }}
      >
        <div className="glass__scene">
          <img className="glass__garden" src={garden} alt="" />
          <Photo className="glass__photo" photo={PHOTO} />
          <div className="glass__shade" />
          <div className="glass__mist" data-clear={clear.map((one, i) => one && i + 1).filter(Boolean).join(' ')} />
          <div className="glass__coming" />
        </div>
        <div className="glass__paper" />

        <div className="glass__words">
          <p className="glass__eyebrow t-label">{eyebrow}</p>
          <h2 className="t-title" id={headingId(id)}>{title}</h2>
          <p className="glass__first t-body">{first}</p>
          <p className="glass__lead t-body" id={`${id}-lead`}>{lead}</p>
        </div>

        <div className="glass__lines" role="group" aria-labelledby={`${id}-lead`} ref={written}>
          {patterns.map((pattern, i) => (
            <button key={pattern} className="glass__line" type="button" aria-pressed={clear[i]} onClick={() => turn(i)} style={{ '--i': i }}>
              <span className="glass__letters t-display" data-through><Wet>{pattern}</Wet></span>
              <span className="glass__touch" data-through />
            </button>
          ))}
        </div>
      </div>

      <div className="container glass__rest">
        <p className="glass__third t-body">{third}</p>
        <p className="t-statement-m">{last}</p>
      </div>
    </section>
  );
}
