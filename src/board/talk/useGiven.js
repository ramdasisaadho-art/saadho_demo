import { useEffect, useRef, useState } from 'react';
import { MOST_PICTURE, NO_PICTURE, PICTURE_TYPES, TOO_LARGE } from '../../tasks/pictureRules.js';

/** So long after the last sign of it, nothing is held over the page any more (ms): what tells of its leaving isn't the same in all browsers. */
const LEFT = 400;

/**
 * Pictures given to the card that is open: dropped anywhere on its page, pasted, or chosen (take).
 * onGive(files); isOver: something is held over the page; wrong: why the last ones weren't taken
 */
export function useGiven(onGive) {
  const [isOver, setOver] = useState(false);
  const [wrong, setWrong] = useState('');
  const give = useRef(onGive);
  useEffect(() => {
    give.current = onGive;
  });

  const take = (files) => {
    const odd = files.find(({ type }) => !PICTURE_TYPES.includes(type)) ? NO_PICTURE : files.some(({ size }) => size > MOST_PICTURE) ? TOO_LARGE : '';
    setWrong(odd);
    const good = files.filter(({ type, size }) => PICTURE_TYPES.includes(type) && size <= MOST_PICTURE);
    if (good.length) give.current(good);
  };

  useEffect(() => {
    let left;
    const isFile = ({ dataTransfer }) => dataTransfer?.types.includes('Files');
    const over = (e) => {
      if (!isFile(e)) return;
      // Else the browser would leave the page and open it
      e.preventDefault();
      setOver(true);
      clearTimeout(left);
      left = setTimeout(() => setOver(false), LEFT);
    };
    const drop = (e) => {
      if (!isFile(e)) return;
      e.preventDefault();
      clearTimeout(left);
      setOver(false);
      take([...e.dataTransfer.files]);
    };
    const paste = (e) => {
      const files = [...(e.clipboardData?.files ?? [])];
      // Words that were copied with a picture of them are words
      if (!files.length || e.clipboardData.getData('text/plain')) return;
      e.preventDefault();
      take(files);
    };
    const all = { dragenter: over, dragover: over, drop, paste };
    Object.entries(all).forEach(([name, act]) => window.addEventListener(name, act));
    return () => {
      clearTimeout(left);
      Object.entries(all).forEach(([name, act]) => window.removeEventListener(name, act));
    };
  }, []);
  return { isOver, wrong, take };
}
