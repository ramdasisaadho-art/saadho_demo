import { Component, useLayoutEffect, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { showAs } from './asIf.js';
import { GROUNDS } from './grounds.js';
import './stage.css';

/**
 * A component on what it lies on, in one of its states.
 * Draw: how it is drawn (pieces.js);  props: its state's;  on: its ground;  label: said in the corner
 */
export function Stage({ Draw, name, state, props: { as, ...props }, on, wide, label, go, className }) {
  const room = useRef(null);
  const { isDark, picture } = GROUNDS[on];
  // After every drawing: what is pressed may be another element now
  useLayoutEffect(() => showAs(room.current, as));
  return (
    <div
      className={cx('stage', `stage--${on}`, isDark && 'stage--dark', wide && 'stage--wide', wide === 'page' && 'stage--page', className)}
      data-nav={isDark ? 'dark' : undefined}
      style={picture && { '--picture': `url("${picture}")` }}
    >
      {label && <p className="stage__label t-meta">{label}</p>}
      <div className="stage__room" ref={room}>
        <Guard name={name}>
          <Draw {...props} state={state} on={on} go={go} />
        </Guard>
      </div>
    </div>
  );
}

/** One that fails says so in its own place, and the others go on. */
class Guard extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    const { error } = this.state;
    return error ? <p className="stage__wrong t-meta">“{this.props.name}” can’t be shown: {error.message}</p> : this.props.children;
  }
}
