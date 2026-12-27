import { useEffect, useState } from 'react';

/*
  Which pieces of the playground a design is made of, or began as: those whose `uses` (src/playground/tools/pieces.js)
  name the study with this design chosen, '/study/talks?tags=beads'. Read only once a part is opened.
*/

/** The pieces of the design `current` of a group: [{ title, href }]. */
export function usePiecesOf({ keys, current }) {
  const [playground, set] = useState(null);
  useEffect(() => {
    let isLeft = false;
    import('../playground/tools/pieces.js').then((all) => isLeft || set(all));
    return () => {
      isLeft = true;
    };
  }, []);
  if (!playground) return [];
  const { PIECES, partOf, placesOf, nameOfVersion } = playground;
  const isOf = ({ address }) => {
    const asked = new URLSearchParams(address.split('?')[1]);
    return keys.some((key) => asked.get(key) === current);
  };
  return Object.values(PIECES).flatMap((piece) => {
    const place = placesOf(piece.uses).find(isOf);
    if (!place) return [];
    const { version } = place;
    return [{ title: `${partOf(piece).name}: ${version ? nameOfVersion(piece, version) : piece.tab}`, href: `/playground/${piece.name}${version ? `?version=${version}` : ''}` }];
  });
}
