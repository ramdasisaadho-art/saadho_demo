import { useRef, useState } from 'react';
import { SECTION_SPLIT } from '../../../lib/breakpoints.js';
import { cx } from '../../../lib/cx.js';
import { useInView, useMediaQuery } from '../../../lib/hooks.js';
import { Emblem } from '../../icons/Emblem.jsx';
import { Ornament } from '../../icons/Ornament.jsx';
import { useWash } from '../../watercolor/useWatercolor.js';
import { WatercolorFrame } from '../../watercolor/WatercolorFrame.jsx';
import { Section } from '../Section.jsx';
import { SectionHead } from '../SectionHead.jsx';
import { Lamplight } from '../Lamplight.jsx';
import { Invocation } from '../prose/Invocation.jsx';
import { MantraTerms } from './MantraTerms.jsx';
import './mantra-mandala.css';

// Beads of the mala between two syllables on the ring
const BEADS_BETWEEN = 2;

/**
 * The mantra as a yantra, on a band from edge to edge: ॐ at the centre, the
 * syllables in Devanagari on a ring around it, evenly, however many there are, with beads of
 * a mala between them, and each one's sound and element outside the ring, where a seal's
 * inscription runs. As the band comes into view the mantra is recited as it is said, Om
 * first: ॐ is written at the centre and the lamp's light comes up there with it and breathes
 * (the diya's on the invitation's clay; Apple Watch Breathe's one calm figure); then each
 * syllable is written in turn around the ring, clockwise from the top, one to a breath, and
 * the beads after it are touched. The
 * name is glossed under the title (MantraTerms), and the band closes on the bridge, under the
 * figure; what Om is and the paragraphs follow on the paper. A syllable's emblem, once drawn,
 * stands outside the ring over its reading. What Om is (`om.text`) closes the band, under the figure. With the page's wash on (useWash), the band comes
 * up out of the paper in a wash of its own colour and thins out into it again
 * (WatercolorFrame). On a laptop the head and the paragraphs stand on the left and the band,
 * as a card of its colour, on the right, so the mantra is read beside the words about it, not
 * under them, and what Om is stands under the head's lines instead of in the band, as the line the paragraph turns on, in the serif. Same props as MantraPlain.
 *
 * Where the syllables carry a `meaning`, each can be chosen (hover, focus, tap) and what its
 * element is in the reader is read under the figure, in the band, the first on show to begin with; a row
 * of the sounds under it chooses them too.
 *
 * tone: the band's colour, a design choice rather than content (MantraMandalaGold sets it).
 *   'clay': cream words on clay, the light added to it (screen) as the invitation's diya's;
 *           the band is `data-nav="dark"`, so the header turns smoky over it.
 *   'gold': clay words on the pale gold of MantraRow's Om band, the light gilding it (overlay),
 *           as there; dark words, so the header stays light glass over it.
 */
export function MantraMandala({ id, eyebrow, title, terms, intro, syllables, bridge, om, body, tone = 'clay' }) {
  const ref = useRef(null);
  const recited = useInView(ref, 0.5);
  // On a laptop what Om is stands with the words about the mantra, not inside its band
  const beside = useMediaQuery(SECTION_SPLIT);
  const n = syllables.length;
  const [picked, setPicked] = useState(0);
  const meant = syllables.some((s) => s.meaning);
  // Where each syllable stands on the ring (a share of a turn, from the top, clockwise)
  const at = (i) => `${i / n}turn`;
  const wash = useWash(tone, id);
  // Under the figure, in the band
  const meanings = meant && (
    <div className="mantra-mandala__meanings">
      <div className="mantra-mandala__chooser" role="group" aria-label="The syllables">
        {syllables.map((s, i) => (
          <button
            key={i}
            type="button"
            className="mantra-mandala__choice t-label"
            aria-pressed={i === picked}
            onClick={() => setPicked(i)}
          >
            {s.sound}
          </button>
        ))}
      </div>
      <div className="mantra-mandala__readings" aria-live="polite">
        {syllables.map((s, i) => (
          <div key={i} className="mantra-mandala__meaning" data-on={i === picked || undefined} aria-hidden={i !== picked}>
            <p className="mantra-mandala__meaning-name t-label">{[s.sound, s.element].filter(Boolean).join(' · ')}</p>
            {s.meaning && <p className="mantra-mandala__meaning-text t-body">{s.meaning}</p>}
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <Section id={id} column={false} className={cx('mantra-mandala', `mantra-mandala--${tone}`)}>
      <div className="mantra-mandala__layout">
      <SectionHead
        className="mantra-mandala__head"
        id={id}
        eyebrow={eyebrow}
        title={title}
        intro={intro}
        align="center"
        mark={<MantraTerms className="mantra-mandala__terms" terms={terms} align={beside ? 'start' : 'center'} />}
      />
      <WatercolorFrame edges={wash} className="mantra-mandala__frame">
        <div className="mantra-mandala__band" data-nav={tone === 'clay' ? 'dark' : undefined}>
          <div ref={ref} className={cx('mantra-mandala__figure', om && 'mantra-mandala__figure--om')} style={{ '--n': n }}>
            <Lamplight className="mantra-mandala__light" lit={recited} blend={tone === 'clay' ? 'add' : 'gild'} />
            {om && (
              <div className="mantra-mandala__om">
                {om.script ? (
                  <>
                    <Invocation className="mantra-mandala__om-script" text={om.script} size="xxl" written={recited} />
                    <span className="visually-hidden">{om.sound}</span>
                  </>
                ) : (
                  <p className="mantra-mandala__om-sound t-statement-l">{om.sound}</p>
                )}
              </div>
            )}
            <ol className="mantra-mandala__ring">
              {syllables.map((s, i) => (
                <li key={i} className="mantra-mandala__syllable" style={{ '--i': i, '--a': at(i) }}>
                  {meant && (
                    <button
                      type="button"
                      className="mantra-mandala__pick"
                      aria-pressed={i === picked}
                      aria-label={[s.sound, s.element].filter(Boolean).join(', ')}
                      onClick={() => setPicked(i)}
                      onPointerEnter={() => setPicked(i)}
                      onFocus={() => setPicked(i)}
                    />
                  )}
                  {s.script ? (
                    <Invocation className="mantra-mandala__script" text={s.script} size="xxl" written={recited} />
                  ) : (
                    <span className="mantra-mandala__script t-statement-l">{s.sound}</span>
                  )}
                  <span className="mantra-mandala__reading">
                    {s.emblem && <Emblem className="mantra-mandala__emblem" name={s.emblem} drawn={recited} />}
                    {s.script && <span className={cx('mantra-mandala__sound', beside ? 't-statement-m' : 't-statement-s')}>{s.sound}</span>}
                    {s.element && <span className="mantra-mandala__element t-label">{s.element}</span>}
                  </span>
                </li>
              ))}
            </ol>
            <span className="mantra-mandala__beads" aria-hidden="true">
              {syllables.flatMap((_, i) =>
                Array.from({ length: BEADS_BETWEEN }, (_, k) => {
                  const f = (k + 1) / (BEADS_BETWEEN + 1);
                  // Between this syllable and the next, touched after it is said
                  return (
                    <span
                      key={`${i}-${k}`}
                      className="mantra-mandala__bead"
                      style={{ '--a': `${(i + f) / n}turn`, '--i': i + f }}
                    >
                      <Ornament name="dot" drawn={recited} />
                    </span>
                  );
                }),
              )}
            </span>
          </div>
          {meanings}
          {bridge && <p className="mantra-mandala__bridge t-body">{bridge}</p>}
          {om?.text && !beside && <p className="mantra-mandala__om-text mantra-mandala__om-text--in mantra-mandala__om-line t-lede">{om.text}</p>}
          {/* On a phone the words about the sadhana are said on the band itself, under the figure */}
          {!beside && body?.length > 0 && (
            <div className="mantra-mandala__om-text mantra-mandala__om-text--in mantra-mandala__body--in">
              {body.map((p, i) => (
                <p key={i} className="t-lede">
                  {p}
                </p>
              ))}
            </div>
          )}
        </div>
      </WatercolorFrame>
      {om?.text && beside && <p className="mantra-mandala__om-text mantra-mandala__om-text--beside t-statement-m">{om.text}</p>}
      {beside && body?.length > 0 && (
        <div className="mantra-mandala__body">
          {body.map((p, i) => (
            <p key={i} className="t-lede">
              {p}
            </p>
          ))}
        </div>
      )}
      </div>
    </Section>
  );
}
