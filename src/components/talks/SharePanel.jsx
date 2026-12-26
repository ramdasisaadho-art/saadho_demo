import { useEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { langOf, say, timeOf } from '#lib/talks/tell.js';
import { SwapWords } from './SwapWords.jsx';
import { useTalksContext } from './TalksContext.js';
import { useSharePanel } from './useSharePanel.js';
import { linkTo, wordsFor } from './useShare.js';
import './share-panel.css';

/* Plain links to where each network takes what is shared: nothing of theirs is on the page */
// Spaces are written out: some of these apps read a + as a +
const asked = (words) => Object.entries(words).map(([name, value]) => `${name}=${encodeURIComponent(value)}`).join('&');
const PLACES = {
  whatsapp: (url, text) => `https://wa.me/?${asked({ text: `${text}\n${url}` })}`,
  facebook: (url) => `https://www.facebook.com/sharer/sharer.php?${asked({ u: url })}`,
  x: (url, text) => `https://x.com/intent/tweet?${asked({ url, text })}`,
  telegram: (url, text) => `https://t.me/share/url?${asked({ url, text })}`,
  email: (url, text, title) => `mailto:?${asked({ subject: title, body: `${text}\n${url}` })}`,
};
/** How long "Copied" stands. */
const COPIED_FOR = 2400;

/**
 * Where to share a talk, or a line of it, where there is no share sheet of the phone's own. The button opens into it:
 * its sign goes to the left, turns into the link's and draws the brush's line behind it, and where it stood is the ×.
 * It lies on the page, which goes on scrolling (useSharePanel).
 * button, line: { at, text }, as useShare gives them;  second: where the film is, to begin there;  onEnd: it is closed
 */
export default function SharePanel({ talk, button, line, second, onEnd }) {
  const { words, features } = useTalksContext();
  const panel = useRef(null);
  const [fromHere, setFromHere] = useState(false);
  // null, 'copied' or 'failed'
  const [copying, setCopying] = useState(null);
  // Where the film was as it was opened: it may be playing
  const [here] = useState(second);
  const { isOpen, close, turn } = useSharePanel(panel, { button, isLine: Boolean(line), onEnd });
  const url = linkTo(talk, line ? line.at : fromHere && here);
  const text = wordsFor(talk, line);
  const isCopied = copying === 'copied';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(line ? `${text}\n${url}` : url);
      setCopying('copied');
    } catch {
      setCopying('failed');
    }
  };
  useEffect(() => {
    if (!isCopied) return undefined;
    const later = setTimeout(() => setCopying(null), COPIED_FOR);
    return () => clearTimeout(later);
  }, [isCopied]);

  const signs = (
    <span className="share-panel__signs" data-from="sign">
      <PenIcon name="share" className="share-panel__from-sign" />
      <PenIcon name="link" className="share-panel__link" />
      <PenIcon name="tick" className="share-panel__tick" />
    </span>
  );
  return (
    <div
      className={cx('share-panel', line && 'share-panel--line', isOpen && 'is-open')}
      ref={panel}
      popover="manual"
      role="group"
      tabIndex={-1}
      aria-label={line ? words.sharing.line : words.sharing.talk}
      // The second press of a double one, on what has only now come under the pointer
      onClickCapture={(e) => e.detail > 1 && !e.target.closest('.share-panel__close') && (e.preventDefault(), e.stopPropagation())}
    >
      <span className="share-panel__shadow" />
      <div className="share-panel__paper">
        <span className="share-panel__ground" />
        {line && <p className="share-panel__said t-statement-s" lang={langOf(line.text)}>{line.text}</p>}
        <div className="share-panel__row" data-row>
          {copying === 'failed' ? (
            <>
              {signs}
              <input className="share-panel__address t-body-s" readOnly value={url} aria-label={words.sharing.notCopied} ref={takeUp} />
            </>
          ) : (
            <button type="button" className={cx('share-panel__copy t-body-s', isCopied && 'is-copied')} onClick={copy} inert={!isOpen} data-first>
              {signs}
              <SwapWords words={words.sharing.copy} others={words.sharing.copied} isOther={isCopied} />
            </button>
          )}
          <button type="button" className="share-panel__close" aria-label={words.sharing.close} onClick={turn}>
            <PenIcon name="close" />
          </button>
          <span className="share-panel__stroke" />
        </div>
        <span className="visually-hidden" role="status">{isCopied && words.sharing.copied}</span>
        {!line && <span className="share-panel__from-word" data-from="word" aria-hidden="true">{button.textContent}</span>}
        <div className="share-panel__rest" inert={!isOpen}>
          {copying === 'failed' && <p className="share-panel__failed t-meta" role="alert">{words.sharing.notCopied}</p>}
          <ul className="share-panel__places">
            {Object.entries(PLACES).map(([name, to]) => (
              <li key={name}>
                <a className="share-panel__place" href={to(url, text, talk.title)} target="_blank" rel="noopener" onClick={() => close()}>
                  <PenIcon name={name} />
                  <span className="share-panel__name t-meta">{words.sharing[name]}</span>
                </a>
              </li>
            ))}
          </ul>
          {features.line && !line && here > 0 && (
            <label className="share-panel__begin t-body-s">
              <input type="checkbox" className="visually-hidden" checked={fromHere} onChange={(e) => { setFromHere(e.target.checked); setCopying(null); }} />
              <span className="share-panel__box">
                <PenIcon name="tick" />
              </span>
              {say(words.sharing.begin, { time: timeOf(here) })}
            </label>
          )}
        </div>
      </div>
    </div>
  );
}

/** The address, chosen whole, so that one key or one long press takes it. */
function takeUp(input) {
  input?.focus({ preventScroll: true });
  input?.select();
}
