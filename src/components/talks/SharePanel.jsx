import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { SocialIcon } from '#footer/SocialIcon.jsx';
import { langOf, say, timeOf } from '#lib/talks/tell.js';
import { useTalksContext } from './TalksContext.js';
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
/** How far from the button, and from the screen's edges, it stands. */
const GAP = 10;
const EDGE = 16;

/**
 * A small sheet to share a talk with, or a line of it, where there is no share sheet of the phone's own: by its
 * button, on a phone at the foot of the screen.
 * button, line: { at, text }, as useShare gives them;  second: where the film is, to begin there;  onEnd: it was closed
 */
export default function SharePanel({ talk, button, line, second, onEnd }) {
  const { words, features } = useTalksContext();
  const id = useId();
  const panel = useRef(null);
  const [fromHere, setFromHere] = useState(false);
  const [isCopied, setCopied] = useState(false);
  // Where the film was as it was opened: it may be playing
  const [here] = useState(second);
  const url = linkTo(talk, line ? line.at : fromHere && here);
  const text = wordsFor(talk, line);

  useLayoutEffect(() => {
    const el = panel.current;
    el.showModal();
    const by = button.getBoundingClientRect();
    const [width, height] = [el.offsetWidth, el.offsetHeight];
    const isUnder = by.bottom + GAP + height < window.innerHeight - EDGE;
    el.style.setProperty('--at-x', `${Math.max(EDGE, Math.min(window.innerWidth - width - EDGE, by.right - width))}px`);
    el.style.setProperty('--at-y', `${isUnder ? by.bottom + GAP : Math.max(EDGE, by.top - GAP - height)}px`);
  }, [button]);
  // The page may be left behind with it open
  useEffect(() => {
    const el = panel.current;
    return () => el.close();
  }, []);

  const copy = () => navigator.clipboard?.writeText(line ? `${text}\n${url}` : url).then(() => setCopied(true), () => {});

  return (
    // A press beside the sheet is a press on the dialog itself
    <dialog className="share-panel" ref={panel} aria-labelledby={`${id}-title`} onClose={onEnd} onClick={(e) => e.target === panel.current && panel.current.close()}>
      <div className="share-panel__in">
        <h2 className="share-panel__title t-label" id={`${id}-title`}>{line ? words.sharing.line : words.sharing.talk}</h2>
        <button type="button" className="share-panel__close" aria-label={words.sharing.close} onClick={() => panel.current.close()}>
          <PenIcon name="close" />
        </button>
        {line && <p className="share-panel__line t-statement-s" lang={langOf(line.text)}>{line.text}</p>}
        <button type="button" className="share-panel__copy t-body-s" onClick={copy}>
          <PenIcon name="link" />
          <span aria-live="polite">{isCopied ? words.sharing.copied : words.sharing.copy}</span>
        </button>
        <ul className="share-panel__places">
          {Object.entries(PLACES).map(([name, to]) => (
            <li key={name}>
              <a className="share-panel__place" href={to(url, text, talk.title)} target="_blank" rel="noopener">
                <span className="share-panel__mark">
                  <SocialIcon name={name} />
                </span>
                {words.sharing[name]}
              </a>
            </li>
          ))}
        </ul>
        {features.line && !line && here > 0 && (
          <label className="share-panel__from t-body-s">
            <input type="checkbox" checked={fromHere} onChange={(e) => { setFromHere(e.target.checked); setCopied(false); }} />
            {say(words.sharing.begin, { time: timeOf(here) })}
          </label>
        )}
      </div>
    </dialog>
  );
}
