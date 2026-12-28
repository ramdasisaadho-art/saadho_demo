import { forgetRefused } from './store.js';
import { useAWhile } from './useAWhile.js';
import './notice.css';

/**
 * A few words low on the page: what was just done, with its Undo; that the server isn't there; or that something couldn't be done.
 * done: { id, says, back }; onGone(): it has been long enough
 */
export function Notice({ store: { isAway, refused }, done, onGone }) {
  const reads = useAWhile(done, onGone);
  const undo = () => {
    onGone();
    done.back();
  };
  return (
    <div className="notice tool" role="status">
      {isAway && <p className="notice__one tool__glass t-body-s">The site isn’t answering just now. What you write and press is kept, and goes as soon as it’s back.</p>}
      {refused && <p className="notice__one tool__glass t-body-s">{refused.why}<button type="button" className="tool__press notice__press" onClick={forgetRefused}>All right</button></p>}
      {done && !refused && <p key={done.id} className="notice__one tool__glass t-body-s" {...reads}>{done.says}<button type="button" className="tool__press notice__press" onClick={undo}>Undo</button></p>}
    </div>
  );
}
