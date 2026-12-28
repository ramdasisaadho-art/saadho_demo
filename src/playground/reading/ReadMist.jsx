import { FlameBeside } from './FlameBeside.jsx';
import { Hold, Leave, Other, ReadingSheet, ToNow } from '#components/talks/read/sheet/ReadingSheet.jsx';
import { doored } from '#components/talks/read/Doored.jsx';
import { Sentences } from './Sentences.jsx';
import { useAlong } from './useAlong.js';
import { Valley } from './Valley.jsx';
import { Find } from './Find.jsx';
import { FineRing } from '#studies/talk/FineRing.jsx';
import './read-mist.css';

/**
 * His words in the valley's mist, as on an old mountain scroll: the snow peaks stand far over them, the ashram and its trees near at
 * the foot, and between the two lies a bank of mist, which is the paper itself. The words come up out of it and go into it
 * again. While he speaks it drifts.
 */
function MistSheet(given) {
  const { reading, along, room, list } = useAlong(given);
  const { pieces, isFinding, place } = reading;
  const { text, painting, find } = given;
  return (
    <ReadingSheet reading={reading} className="read-mist">
      <Valley painting={painting} className="read-mist__far" />
      <Valley painting={painting} className="read-mist__near" />
      <div className="read-mist__bank read-mist__bank--far" />
      <div className="read-mist__bank read-mist__bank--near" />
      <div className="read-mist__all">
        <div className="read-mist__film" ref={place} />
        <div className="read-mist__room no-bar" ref={room} data-said-room>
          {pieces && (
            <Sentences key={text.language} ref={list} reading={reading} isFull={along.isFree || isFinding} onReach={along.reach}>
              <FlameBeside now={reading.now} />
            </Sentences>
          )}
        </div>
        <div className="read-mist__tools reading__hand">
          <Hold reading={reading} Face={FineRing} className="read-mist__hold" />
          {along.isAway ? <ToNow reading={reading} onBack={along.back} /> : <Find reading={reading} />}
          {!find.isOpen && !along.isAway && <Other reading={reading} />}
        </div>
        <Leave reading={reading} className="read-mist__leave reading__hand" />
      </div>
    </ReadingSheet>
  );
}

export const ReadMist = doored(MistSheet);
