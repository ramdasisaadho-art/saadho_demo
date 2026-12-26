import { useEffect, useState } from 'react';

/*
  Which pieces of the playground a design is made of, or began as: those whose `uses` (src/playground/tools/pieces.js)
  name the study with this design chosen, '/study/talks?tags=beads'. Read only once a part is opened.
*/

/** The pieces of the design `current` of a group: [{ title, href }]. */
export function usePiecesOf({ keys, current }) {
  const [all, set] = useState([]);
  useEffect(() => {
    let isLeft = false;
    import('../playground/tools/pieces.js').then(({ PIECE_NAMES, toldOf }) => isLeft || set(PIECE_NAMES.map(toldOf)));
    return () => {
      isLeft = true;
    };
  }, []);
  const isOf = ({ address }) => {
    const asked = new URLSearchParams(address.split('?')[1]);
    return keys.some((key) => asked.get(key) === current);
  };
  return all.flatMap(({ name, title, places }) => {
    const place = places.find(isOf);
    return place ? [{ title, href: `/playground/${name}${place.version ? `?version=${place.version}` : ''}` }] : [];
  });
}
