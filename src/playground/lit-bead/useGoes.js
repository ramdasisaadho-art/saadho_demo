import { useState } from 'react';

/**
 * Where the light in a row is, and where it came from. lit: the place of the lit one, -1 for none.
 * Returns { at, goes }: its place, or the last there was;  'up' where there was none, 'right', 'left', 'out', null at first.
 */
export function useGoes(lit) {
  const [now, set] = useState({ lit, at: Math.max(lit, 0), goes: null });
  if (now.lit === lit) return now;
  const next = { lit, at: lit < 0 ? now.at : lit, goes: lit < 0 ? 'out' : now.lit < 0 ? 'up' : lit > now.lit ? 'right' : 'left' };
  set(next);
  return next;
}
