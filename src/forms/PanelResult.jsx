import { useRef } from 'react';
import { Emblem } from '#components/icons/Emblem.jsx';
import { useCopied } from '#lib/useCopied.js';
import './panel-result.css';

/**
 * What the panel says once it is sent: an emblem painted on, a line or two, and the link it was
 * answered with, if any.
 * content: the form's `done` words. when: what its note's {when} stands for (the next Satsang's day
 * and time); a note that needs it is left out without it.
 */
export function PanelResult({ id, titleRef, content, hidden, inviteUrl, when }) {
  const [copied, copy] = useCopied();
  const address = useRef(null);
  const note = (when || !content.note?.includes('{when}')) && content.note?.replace('{when}', when);

  // Where the browser doesn't let one, it is chosen, to be copied by hand
  const copyLink = async () => (await copy(inviteUrl)) || window.getSelection()?.selectAllChildren(address.current);

  return (
    <div className="hp-done" hidden={hidden}>
      <div data-rise>
        <Emblem className="hp-done__emblem" name={content.emblem} drawn={!hidden} />
      </div>
      <h2 className="hp-done__title t-heading" id={id} ref={titleRef} tabIndex={-1} data-rise>{content.title}</h2>
      <p className="hp-done__text t-body" data-rise>{content.text}</p>
      {inviteUrl && (
        <>
          <div className="hp-link t-body-s" data-rise>
            <span ref={address}>{inviteUrl.replace(/^https:\/\//, '')}</span>
            <button type="button" className="t-meta t-strong" onClick={copyLink} aria-live="polite">
              {copied === 'copied' ? content.copied : content.copy}
            </button>
          </div>
          {note && <p className="hp-done__note t-meta" data-rise>{note}</p>}
        </>
      )}
    </div>
  );
}
