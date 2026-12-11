import { UserRound } from 'lucide-react';
import { cx } from '../lib/cx.js';
import './avatar.css';

/**
 * A person in a fine clay circle.
 *   With `user`: their photo, else their initial, else a quiet figure (AvatarFace).
 *   Without:     the quiet figure, the same for everyone (the "you" mark in the header
 *                and the phone menu; who you are waits inside).
 * size: 'sm' 40px | 'md' 46px | 'lg' 64px.
 * as:   the element to render ('span' by default; the header's trigger is an 'a').
 * children are laid over the circle (the header's drawn ring).
 */
export function Avatar({ user, size = 'sm', as: Tag = 'span', className, children, ...rest }) {
  return (
    <Tag
      className={cx('avatar', `avatar--${size}`, !user && 'avatar--figure', user?.photo && 'avatar--photo', className)}
      {...rest}
    >
      {user ? <AvatarFace user={user} /> : <UserRound className="avatar-figure" aria-hidden="true" />}
      {children}
    </Tag>
  );
}

/**
 * What fills the circle for whoever is signed in. Never empty: their profile photo if
 * they've added one; else the first letter of their name; else (no name yet) the first
 * letter of the email they signed in with; else a quiet figure.
 */
export function AvatarFace({ user }) {
  if (user.photo) return <img className="avatar-photo" src={user.photo} alt="" decoding="async" />;
  const from = user.name?.trim() || (user.contact?.includes('@') ? user.contact.trim() : '');
  const letter = from.charAt(0).toUpperCase();
  return letter || <UserRound className="avatar-figure" aria-hidden="true" />;
}

/**
 * Who you are signed in as, in words. Never empty: their name; else (no name yet) the
 * number or email they signed in with; else simply "Signed in".
 */
export const whoLabel = (user) => user.name?.trim() || user.contact?.trim() || 'Signed in';
