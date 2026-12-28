import { cx } from '#lib/cx.js';
import { FLAMES, PAINTED_ICONS } from '#components/icons/paintedIcons.js';
import './burning-lamp.css';

/**
 * A painted lamp that burns: its bowl comes up out of the dark, then its flame grows from the wick, and as it does its
 * light falls on the ground it stands on. After that the flame lives, very quietly, as in still air, in one breath with
 * the light round it (Lamplight). It is one painting, shown twice, each time cut to its part (FLAMES); one whose flame
 * has no place of its own there comes up whole, and rests.
 *
 * name: which painting (PAINTED_ICONS)
 * lit:  whether it has been lit
 * Parents size it: it is square. The light on the ground meets what is painted behind the lamp, so between the two no
 * parent isolates. Decorative.
 */
export function BurningLamp({ name, lit, className }) {
  const flame = FLAMES[name];
  const src = PAINTED_ICONS[name];
  return (
    <span
      className={cx('burning-lamp', lit && 'is-lit', className)}
      style={flame && { '--left': flame.left, '--top': flame.top, '--right': flame.right, '--bottom': flame.bottom, '--wick': flame.wick }}
      aria-hidden="true"
    >
      <span className="burning-lamp__ground" />
      <img className={cx('burning-lamp__bowl', flame && 'burning-lamp__bowl--apart')} src={src} alt="" />
      {flame && <img className="burning-lamp__flame" src={src} alt="" />}
    </span>
  );
}
