import { useEffect, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { cx } from '#lib/cx.js';
import './dana-bar.css';

/**
 * Whether what `ref` holds is on the screen: null until it is known, and for a ref that holds nothing. A list of refs: any of them.
 */
function useSeen(refs) {
  const [seen, setSeen] = useState(null);
  const list = [refs].flat().filter(Boolean);
  useEffect(() => {
    const els = list.map((ref) => ref.current).filter(Boolean);
    if (!els.length) {
      setSeen(null);
      return;
    }
    const now = new Map();
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) now.set(entry.target, entry.isIntersecting);
      setSeen([...now.values()].some(Boolean));
    });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, list);
  return seen;
}

/**
 * The bar of a phone, "Dāna · 80G", the same in every design: a strip of milky glass that stands on the site's bottom bar (its coin rises into the
 * gap between the words and the button), and where there is none, as in the playground, at the very foot. It is only for a phone: from 1024 px, or
 * wherever the site's header is full, it isn't there.
 *
 * bar: words.bar ({ label, line, button })
 * onGift(button): what a press does; the same as for the page's other buttons with a `gift` (gift.start(button.gift), then the form)
 * after: a ref to the page's first button. With it the bar rises only once that has gone out of sight; without, the bar is there from the start
 * last: a ref (or a list of them) to the page's last button, or buttons to give: the bar goes while one of them is in sight
 * open: true while a form is open: the bar goes
 * dark: smoky glass and light words, for a page that is dark
 * It leaves by sliding down and fading (`--motion`), and is `inert` while it is gone.
 */
export function DanaBar({ bar, onGift, after, last, open = false, dark = false }) {
  const afterSeen = useSeen(after);
  const lastSeen = useSeen(last);
  const isShown = !open && !lastSeen && (!after || afterSeen === false);
  return (
    <div className={cx('dana-bar', dark && 'dana-bar--dark', isShown && 'is-shown')} inert={!isShown}>
      <p className="dana-bar__words">
        <span className="dana-bar__label t-label">{bar.label}</span>
        <span className="dana-bar__line t-statement-s">{bar.line}</span>
      </p>
      <Button size="sm" onClick={() => onGift(bar.button)}>
        {bar.button.label}
      </Button>
    </div>
  );
}
