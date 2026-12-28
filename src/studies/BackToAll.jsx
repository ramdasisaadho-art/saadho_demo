/** The head of a line of the panel that is opened: its name, and the way back to all of them. id: the name's, for what it names */
export function BackToAll({ id, name, onBack }) {
  return (
    <button type="button" className="tool__press study-panel__back t-meta" onClick={onBack} aria-label={`${name}. Back to everything`}>
      <span className="tool__chevron tool__chevron--back tool__quiet" aria-hidden="true" />
      <span id={id}>{name}</span>
    </button>
  );
}
