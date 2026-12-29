/** What stands over both steps: the verse, and what this is. */
export function DawnHead({ verse, title, titleId }) {
  return (
    <header>
      <p className="dawn-room__verse dawn-room__rise" lang="sa">{verse}</p>
      <h2 className="dawn-room__title dawn-room__rise t-title-s" id={titleId}>{title}</h2>
    </header>
  );
}
