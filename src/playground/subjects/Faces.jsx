import { Chooser } from './Chooser.jsx';
import { FacesDoors } from './FacesDoors.jsx';

/**
 * By eye: the films under the row become the subjects themselves, a film for each, where they stand
 * (FacesDoors.jsx). The row holds only the way back.
 */
export function Faces({ data, rest, open, show, chosen, choose, ...given }) {
  return (
    <Chooser
      {...given}
      open={open}
      view={open === null ? null : 'doors'}
      row={open === null ? rest.row : rest.all}
      pen={open === null ? rest.pen : 'all'}
      toggle={() => show(open === null ? 'doors' : null)}
      close={() => show(null)}
      press={choose}
      className="faces"
    />
  );
}
Faces.steps = { opened: () => 'doors', further: () => 'suffering-loss', most: () => 'conscious-leadership' };
Faces.Films = FacesDoors;
