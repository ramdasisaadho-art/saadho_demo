const partsOf = ({ position = '50% 50%' }) => position.split(' ');

/** Where a photo's subject is (assets/images.yaml, position: "82% 60%"), as place.css reckons with it: across, and its height as a share of the photo's own. */
export function focusOf(position) {
  const [x, y] = partsOf({ position });
  return { '--place-x': x, '--place-focus': parseFloat(y) / 100 };
}

/** What it is of is in its upper half, as a face is, and not land or water one looks out on. */
export const isHighUp = (photo) => parseFloat(partsOf(photo)[1]) < 47;
