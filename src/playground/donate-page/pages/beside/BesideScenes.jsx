import { BesideScene } from './BesideScene.jsx';
import './beside-scenes.css';

/**
 * The photographs one goes by. Each comes up from below and lies over the last, which stays where it is and grows dim (beside-scenes.css: the page's
 * own scrolling moves them, and script does nothing).
 * scenes: scenes.js;  seen(gift): the ref of what one can look at (useSceneSeen);  isTurned(gift): whether the giving is on this
 * isWide: they stand beside the giving, under the header;  onGift(button)
 */
export function BesideScenes({ scenes, seen, isTurned, isWide, onGift }) {
  return (
    <ol className="beside-scenes">
      {scenes.map(({ key, on, ...scene }) => (
        <li key={key} className="beside-scenes__way" data-on={on} ref={seen(scene.gift)}>
          <BesideScene {...scene} isTurned={isTurned(scene.gift)} isWide={isWide} onGift={onGift} />
        </li>
      ))}
    </ol>
  );
}
