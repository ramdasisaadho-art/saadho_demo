import { EveryWord } from '#sections/parts/list/find/EveryWord.jsx';
import './tags-still.css';

/**
 * No tags: at rest there is the title, the search, the valley, and sooner the films. The words are the
 * search's to offer. On a phone one quiet word stands in the mist, "Every subject"; elsewhere it is in the count's line.
 * What it is given: src/sections/parts/list/find/README.md, "Its parts".
 */
export function TagsStill({ words, openAll, everySaid }) {
  return (
    <div>
      <div className="tags-still__word">
        {!everySaid && <EveryWord words={words} onClick={openAll} />}
      </div>
    </div>
  );
}
TagsStill.root = 'tags-still';
TagsStill.saysEvery = true;
