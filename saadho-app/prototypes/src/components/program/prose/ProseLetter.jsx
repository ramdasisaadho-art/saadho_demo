import { cx } from '../../../lib/cx.js';
import { Section } from '../Section.jsx';
import { SectionHead, SectionIntro } from '../SectionHead.jsx';
import './prose-letter.css';

/**
 * The letter: what the letter designs of `prose` share (ProseLamp, ProseBand, ProseNight,
 * ProseSacred). Everything on one centred axis, like a letter of invitation: the head, whose
 * opening lines are the sans paragraph, the voice that follows them is the serif; the voice,
 * which each design draws in its own way (`voice`); the paragraphs; and the closing line, the
 * one that lingers, signed off with a stroke of the logo's wave, as if the chatter it names
 * had settled.
 *
 * Not a design by itself. A design passes its `voice`, and may add:
 *   surface  the Section's surface ('paper' by default; 'night' turns the header smoky)
 *   crown    something over the head (a sacred line), which spaces itself
 *   mark     an ornament under the title (SectionHead)
 *   signOff  what signs the letter off in place of the wave; it shows even without a coda
 * and tune the spacing on its root (className) with --letter-voice-gap.
 *
 * layout: how it sits on a laptop (the phone is always the one centred axis; ProseNight
 *   is 'aligned', the other designs 'split').
 *   'split'   the head (label, title, mark) on the left, the opening lines, paragraphs and close
 *             on the right, and the voice under both on the page's centre.
 *   'aligned' two axes only: the head on the left, standing as you read; everything read, the
 *             voice too, in one column on the right.
 */
export function ProseLetter({ id, layout = 'split', surface, eyebrow, title, titleEm, lede, body, coda, crown, mark, voice, signOff, className }) {
  const sign = signOff || (coda && <span className="prose-letter__wave" aria-hidden="true" />);
  return (
    <Section id={id} surface={surface} column={false} className={cx('prose-letter', `prose-letter--${layout}`, className)}>
      <div className="prose-letter__sheet">
        {crown}
        <SectionHead className="prose-letter__head" id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} align="center" mark={mark} />
        <div className="prose-letter__main">
          {lede && <SectionIntro className="prose-letter__lede" intro={lede} role="lede" />}
          {body?.length > 0 && (
            <div className="prose-letter__body">
              {body.map((p, i) => (
                <p key={i} className="t-body">
                  {p}
                </p>
              ))}
            </div>
          )}
          {voice && <div className="prose-letter__voice">{voice}</div>}
          {(coda || sign) && (
            <div className="prose-letter__close">
              {coda && <p className="prose-letter__coda t-statement-s">{coda}</p>}
              {sign}
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
