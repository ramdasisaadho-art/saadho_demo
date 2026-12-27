import { useCallback, useRef, useState } from 'react';

/**
 * Another component comes in the place of the one on show without a gap: the old one stays until the new one has been loaded and measured, and
 * then one gives way to the other. Pressed on quickly, only the last asked for is waited for.
 * key: what is asked for;  props: how it is to be shown
 * Returns { layers: [{ id, props, isOn, isLeaving }], in the order they came (a frame that is moved in the page would load anew);
 *           onReady(id): it can be seen;  onGone(): the old one has faded }
 */
export function useLayers(key, props) {
  const count = useRef(0);
  const [list, setList] = useState([]);
  let now = list;
  const shown = list.findLast(({ isReady }) => isReady);
  if (list.at(-1)?.key !== key) {
    // Back to the one that is still there, or a new one
    now = shown?.key === key ? list.slice(0, list.indexOf(shown) + 1) : [...list.filter((one) => one === shown), { id: (count.current += 1), key }];
  }
  if (now.at(-1).props !== props) now = [...now.slice(0, -1), { ...now.at(-1), props }];
  if (now !== list) setList(now);
  const onReady = useCallback((id) => setList((was) => was.map((one) => (one.id === id && !one.isReady ? { ...one, isReady: true } : one))), []);
  const onGone = useCallback(() => setList((was) => was.slice(was.findLastIndex(({ isReady }) => isReady))), []);
  const last = now.findLast(({ isReady }) => isReady);
  return { layers: now.map((one) => ({ ...one, isOn: one === last, isLeaving: Boolean(one.isReady && one !== last) })), onReady, onGone };
}
