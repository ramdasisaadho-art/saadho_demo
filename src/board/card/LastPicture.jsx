import { useState } from 'react';

/** Of a version that no longer runs: how it last looked, if it was photographed (../Still.jsx), and a plain word about it. */
export function LastPicture({ piece, version }) {
  const [isMissing, setMissing] = useState(false);
  return (
    <figure className="last-picture">
      {!isMissing && <img src={`/tasks/api/stills/${encodeURIComponent(piece)}/${encodeURIComponent(version)}`} alt="" onError={() => setMissing(true)} />}
      <figcaption className="t-body-s">This one doesn’t run any more{isMissing ? ', and there is no picture of it.' : '. This is how it last looked.'}</figcaption>
    </figure>
  );
}
