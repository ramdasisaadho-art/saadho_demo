import { useEffect, useLayoutEffect, useRef } from 'react';
import { createScene } from './createScene.js';
import { SCENES } from './scenes.js';
import './inside-scene.css';

/**
 * Who is in the gift, over the giving. The thing one chose opens, and one stands among people; with an amount the paper closes until they are in its figures;
 * once it is given one goes in to them. What is told here is also told by the form, so it is there for the eye alone, but for the photograph of the thanks.
 *
 * cause: a key of given/giving.js;  text: the amount as it is written, or '';  opened: how often the form was opened;  isIn: one is
 * among them from the start;  isGiven
 */
export function InsideScene({ cause, text, opened, isIn, isGiven }) {
  const canvas = useRef(null);
  const band = useRef(null);
  const scene = useRef(null);

  useLayoutEffect(() => {
    const made = createScene(canvas.current, band.current);
    scene.current = made;
    const watch = new ResizeObserver(() => made.measure());
    watch.observe(canvas.current);
    watch.observe(band.current);
    return () => {
      watch.disconnect();
      made.stop();
    };
  }, []);

  useLayoutEffect(() => {
    if (opened) scene.current.begin(cause, isIn);
    // (another cause while it is open is the next one's)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened]);
  useEffect(() => {
    if (opened) scene.current.turnTo(cause);
  }, [cause, opened]);
  useEffect(() => {
    if (opened) scene.current.write(text);
  }, [text, opened]);
  useEffect(() => {
    if (isGiven) scene.current.give();
  }, [isGiven]);

  return (
    <div className="inside-scene" data-place={isGiven ? 'whole' : 'band'} data-shows={text && !isGiven ? 'figures' : 'people'}>
      <div className="inside-scene__band" ref={band} />
      <canvas className="inside-scene__canvas" ref={canvas} {...(isGiven ? { role: 'img', 'aria-label': SCENES[cause].people.alt } : { 'aria-hidden': true })} />
    </div>
  );
}
