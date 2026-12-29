import { RiverWash } from './RiverWash.jsx';
import './river-run.css';

/**
 * The river, down the page behind the sections that stand in it (`children`). However long they are, it is as long: it is painted in
 * pieces, one running into the next, every other one the other way round. Each is painted by itself as one comes down to it.
 */
export function RiverRun({ children }) {
  return (
    <div className="seva-river-run">
      <div className="seva-river-run__bed">
        <RiverWash name="seva-river" className="seva-river-run__piece" />
        <RiverWash name="seva-river" className="seva-river-run__piece" />
        {/* A phone's page is long and narrow */}
        <RiverWash name="seva-river" className="seva-river-run__piece" />
      </div>
      {children}
    </div>
  );
}
