import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { photoOf } from './photos.js';
import './passing-window.css';

/**
 * A large photograph that goes by while its words stay where they are on the screen, seen only through it: where it ends, the words of the
 * next begin. Nothing is held and no script runs. The page scrolls, the words don't.
 * photo:   its name in assets/images.yaml
 * at, narrow: how it is framed, on a laptop and on a phone ('50% 40%');  grow: how much wider than the window it is drawn, running out at the
 *          right, so that its people stand clear of the words
 * tall:    on a phone, how much larger it is drawn, cut off at its top: its people come higher, and are seen before the slate has them
 * children: the words. Where on the screen they stand is the CSS of whoever uses it
 */
export function PassingWindow({ as: Tag = 'div', photo, at, narrow = at, grow = 1, tall = 1, eager, className, children, ...rest }) {
  return (
    <Tag className={cx('passing-window', className)} data-nav="dark" style={{ '--at': at, '--at-narrow': narrow, '--grow': grow, '--tall': tall }} {...rest}>
      <Photo photo={photoOf(photo)} className="passing-window__photo" style={{ objectPosition: undefined }} eager={eager} fetchPriority={eager && 'high'} />
      <div className="passing-window__way" aria-hidden="true">
        <div className="passing-window__screen passing-window__shade" />
      </div>
      <div className="passing-window__mist">
        <div className="passing-window__way">
          <div className="passing-window__screen">{children}</div>
        </div>
      </div>
    </Tag>
  );
}
