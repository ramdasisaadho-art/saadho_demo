import { useEffect, useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { BrandIcon } from '#components/icons/BrandIcon.jsx';
import { BrandSign } from '#components/icons/BrandSign.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { afterAnimations } from '#lib/motion.js';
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
/* What most people here send with, and the link itself, stand first and are doors; the rest are a row of signs */
const FIRST = 'whatsapp';
const REST = Object.keys(PLACES).filter((name) => name !== FIRST);
/** How long "Copied" stands. */
const COPIED_FOR = 2400;

/**
 * Where to share a talk, or a line of it, where there is no share sheet of the phone's own. The button opens into it:
 * its sign and its word go to the left and head the paper, the brush's line is drawn behind them, and where they
 * stood is the ×. It lies on the page, which goes on scrolling (useSharePanel).
 * button, line: { at, text }, as useShare gives them;  second: where the film is, to begin there;  onEnd: it is closed
 */
export default function SharePanel({ talk, button, line, second, onEnd }) {
  const { words, features } = useTalksContext();
  const panel = useRef(null);
  const [fromHere, setFromHere] = useState(false);
  // null, 'copied' or 'failed'
  const [copying, setCopying] = useState(null);
  // The place it has been sent to: its sign moves once, and then the paper folds
  const [sent, setSent] = useState(null);
  // Where the film was as it was opened: it may be playing
  const [here] = useState(second);
  const { isOpen, close, turn } = useSharePanel(panel, { button, isLine: Boolean(line), onEnd });
  const url = linkTo(talk, line ? line.at : fromHere && here);
  const text = wordsFor(talk, line);
  const title = line ? words.sharing.line : words.sharing.talk;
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

  useEffect(() => {
    if (!sent) return undefined;
    let isLeft = false;
    afterAnimations(panel.current).then(() => !isLeft && close());
    return () => {
      isLeft = true;
    };
  }, [sent, close]);

  const to = (name) => ({
    href: PLACES[name](url, text, talk.title),
    target: '_blank',
    rel: 'noopener',
    'data-greets': '',
    'data-sent': sent === name ? '' : undefined,
    onClick: () => setSent(name),
  });
  return (
    <div
      className={cx('share-panel', line && 'share-panel--line', isOpen && 'is-open')}
      ref={panel}
      popover="manual"
      role="group"
      tabIndex={-1}
      aria-label={title}
      // The second press of a double one, on what has only now come under the pointer
      onClickCapture={(e) => e.detail > 1 && !e.target.closest('.share-panel__close') && (e.preventDefault(), e.stopPropagation())}
    >
      <span className="share-panel__shadow" />
      <div className="share-panel__paper">
        <span className="share-panel__ground" />
        <div className="share-panel__head t-body-s" aria-hidden="true">
          <span className="share-panel__sign-place"><PenIcon name="share" /></span>
          <span className="share-panel__title">
            {!line && <span className="share-panel__from-word">{button.textContent}</span>}
            <span className="share-panel__name">{title}</span>
          </span>
          <span className="share-panel__stroke" />
        </div>
        <div className="share-panel__rest" inert={!isOpen}>
          {line && <p className="share-panel__said t-statement-s" lang={langOf(line.text)}>{line.text}</p>}
          <div className="share-panel__ways">
            <ul className="share-panel__doors">
              <li>
                <Button plain className="share-panel__door" icon={<Disc><BrandIcon name={FIRST} /></Disc>} data-first {...to(FIRST)}>
                  {words.sharing[FIRST]}
                </Button>
              </li>
              {copying === 'failed' ? (
                <li className="share-panel__failed">
                  <input className="share-panel__address t-body-s" readOnly value={url} aria-label={words.sharing.notCopied} ref={takeUp} />
                  <p className="t-meta" role="alert">{words.sharing.notCopied}</p>
                </li>
              ) : (
                <li>
                  <Button
                    plain
                    variant="tint"
                    className={cx('share-panel__door share-panel__copy', isCopied && 'is-copied')}
                    icon={<Disc><PenIcon name="link" /><PenIcon name="tick" className="share-panel__tick" /></Disc>}
                    onClick={copy}
                  >
                    <SwapWords words={words.sharing.copy} others={words.sharing.copied} isOther={isCopied} />
                  </Button>
                </li>
              )}
            </ul>
            <ul className="share-panel__places">
              {REST.map((name) => (
                <li key={name}>
                  <a className="share-panel__place" {...to(name)}>
                    <BrandSign name={name} ground="disc" />
                    <span className="t-meta">{words.sharing[name]}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <span className="visually-hidden" role="status">{isCopied && words.sharing.copied}</span>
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
        <button type="button" className="share-panel__close" aria-label={words.sharing.close} onClick={turn}>
          <PenIcon name="close" />
        </button>
      </div>
    </div>
  );
}

/** The gold ground a sign stands on. */
const Disc = ({ children }) => <span className="share-panel__disc">{children}</span>;

/** The address, chosen whole, so that one key or one long press takes it. */
function takeUp(input) {
  input?.focus({ preventScroll: true });
  input?.select();
}
