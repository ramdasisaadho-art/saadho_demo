import { Button } from '#components/Button.jsx';
import { BrandIcon } from '#components/icons/BrandIcon.jsx';
import { withIconDesign } from '#components/icons/iconDesign.jsx';
import { cx } from '#lib/cx.js';
import './share-doors.css';

/**
 * The first two ways to share: WhatsApp, what most people here send with, and the link itself. Each is its sign and its
 * word, close together; WhatsApp leads by its gold. Copied, a tick and its word take the place of the link's.
 * words:    the sharing's (content/site/talks.yaml);  whatsapp: its link's attributes
 * url:      the address, given to be taken by hand where it could not be copied
 * copying:  null, 'copied' or 'failed';  onCopy: the link is wanted
 * className: how the two are laid
 */
export function ShareDoors({ words, whatsapp, url, copying, onCopy, className }) {
  const isCopied = copying === 'copied';
  return (
    <ul className={cx('share-doors', className)}>
      <li>
        <Button plain variant="gold" className="share-doors__door" icon={<Sign name="whatsapp" />} data-first {...whatsapp}>
          {words.whatsapp}
        </Button>
      </li>
      {copying === 'failed' ? (
        <li className="share-doors__failed">
          <input className="share-doors__address t-body-s" readOnly value={url} aria-label={words.notCopied} ref={takeUp} />
          <p className="t-meta" role="alert">{words.notCopied}</p>
        </li>
      ) : (
        <li>
          <Button
            plain
            variant="line"
            className={cx('share-doors__door', isCopied && 'is-copied')}
            data-greets=""
            data-done={isCopied ? '' : undefined}
            aria-label={words.copy}
            face={isCopied ? 'copied' : 'copy'}
            faces={{
              copy: { sign: <Sign name="link" />, label: words.copy },
              copied: { sign: <Sign name="link" copied />, label: words.copied },
            }}
            onClick={onCopy}
          />
        </li>
      )}
    </ul>
  );
}

/** A sign in its place, as wide for each. */
const DoorIcon = withIconDesign(({ name }) => <BrandIcon name={name} />, ({ name, copied }) => copied ? 'copied' : `door-${name}`);
const Sign = (props) => <span className="share-doors__sign"><DoorIcon {...props} /></span>;

/** The address, chosen whole, so that one key or one long press takes it. */
function takeUp(input) {
  input?.focus({ preventScroll: true });
  input?.select();
}
