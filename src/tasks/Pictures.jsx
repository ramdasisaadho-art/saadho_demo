import './pictures.css';

/** list: 'references', of a picture of an idea */
export const pictureAt = ({ file, stamp, list = 'pictures' }) => `/tasks/api/${list}/${encodeURIComponent(file)}?of=${stamp}`;

/** The pictures of a task in one row, all as high as each other; a press opens one large. onOpen(i, the button) */
export function Pictures({ pictures, onOpen }) {
  const there = pictures.filter((one) => !one.isMissing);
  const gone = pictures.filter((one) => one.isMissing);
  return (
    <>
      {there.length > 0 && (
        <ul className="pictures" data-one={there.length === 1 || undefined}>
          {there.map((picture, i) => (
            <li key={picture.file} style={{ '--shape': picture.width / picture.height }}>
              <button type="button" className="pictures__one" aria-label={`Larger: ${picture.says || `picture ${i + 1}`}`} onClick={(e) => onOpen(i, e.currentTarget)}>
                <img src={pictureAt(picture)} width={picture.width} height={picture.height} alt="" decoding="async" />
              </button>
              {picture.says && <p className="pictures__says t-meta">{picture.says}</p>}
            </li>
          ))}
        </ul>
      )}
      {gone.map(({ file }) => <p key={file} className="playground__quiet t-meta">The picture {file} isn’t in tasks/pictures yet.</p>)}
    </>
  );
}
