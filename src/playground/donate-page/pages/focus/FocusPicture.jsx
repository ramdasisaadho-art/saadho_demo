import { useEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { ALL_SOFT, LAYERS, PICTURE } from './picture.js';
import './focus-picture.css';

const placed = ([left, top, width, height]) => ({ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` });

/**
 * The photograph and its lens. Nothing is blurred as one looks: the soft layers are pictures (picture.js), and only their light changes, by the scroll
 * (focus-picture.css), as does the place of the whole. Until it is there one sees it out of focus; then it comes into focus on him.
 */
export function FocusPicture() {
  const sharp = useRef(null);
  const [isThere, setThere] = useState(false);
  useEffect(() => {
    let isLeft = false;
    sharp.current.decode().catch(() => {}).then(() => !isLeft && setThere(true));
    return () => void (isLeft = true);
  }, []);

  return (
    <div className={cx('focus-picture', isThere && 'is-there')}>
      <div className="focus-picture__moves">
        <div className="focus-picture__settles">
          <img ref={sharp} className="focus-picture__whole" src={PICTURE.src} width={PICTURE.width} height={PICTURE.height} alt={PICTURE.alt} fetchPriority="high" decoding="async" />
          {LAYERS.map(({ name, src, place }) => (
            <img key={name} className={`focus-picture__layer focus-picture__layer--${name}`} src={src} style={placed(place)} alt="" decoding="async" />
          ))}
          <img className="focus-picture__whole focus-picture__first" src={ALL_SOFT} alt="" />
        </div>
      </div>
      {/* On a phone the words lie on the picture's lower half: there it is soft all the time */}
      <div className="focus-picture__hush">
        <div className="focus-picture__moves">
          <img className="focus-picture__whole" src={ALL_SOFT} alt="" />
        </div>
      </div>
      <div className="focus-picture__shade" />
      <div className="focus-picture__shade focus-picture__shade--hers" />
      <div className="focus-picture__shade focus-picture__shade--his" />
    </div>
  );
}
