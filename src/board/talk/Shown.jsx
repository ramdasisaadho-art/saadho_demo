import { useState } from 'react';
import { Pictures } from '../../tasks/Pictures.jsx';
import { Viewer } from '../../tasks/Viewer.jsx';

/** A task's pictures; a press shows one large. */
export function Shown({ pictures }) {
  // Which one, and what was pressed for it
  const [large, setLarge] = useState(null);
  return (
    <div>
      <Pictures pictures={pictures} onOpen={(i, from) => setLarge({ i, from })} />
      {large && <Viewer pictures={pictures.filter((one) => !one.isMissing)} first={large.i} from={large.from} onClose={() => setLarge(null)} />}
    </div>
  );
}
