import { Ending } from '#components/articles/look/Ending.jsx';
import { BarIcon } from '#components/icons/BarIcon.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { print } from '#components/icons/brushDrawings.js';
import './folio-end.css';

/** The lotus in the clay of the footer's prints, or open under a spot of gold. */
function Closing({ signed, centred, ...given }) {
  return (
    <Ending {...given} className={centred ? 'colophon colophon--petal' : 'colophon colophon--folio'}>
      <div className="colophon__sign">
        <span className="colophon__lotus" aria-hidden="true">
          {centred ? (
            <Ornament name="dot" className="colophon__sun" />
          ) : (
            <svg className="colophon__stamp" viewBox="0 0 40 40" focusable="false">
              <path fill="url(#icon-clay-print)" d={print.path} />
              <path fill="var(--pigment-ash)" opacity=".85" d={print.light} />
            </svg>
          )}
          <BarIcon name="sadhana" />
        </span>
        {signed && (
          <div className="colophon__words">
            {signed.blessing && <p className={centred ? 't-title' : 't-statement-l'} data-said="blessing">{signed.blessing}</p>}
            {signed.name && <p className="colophon__name t-statement-s" data-said="name">{signed.name}</p>}
          </div>
        )}
      </div>
    </Ending>
  );
}

export const FolioEnd = (props) => <Closing {...props} />;
export const PetalEnd = (props) => <Closing {...props} centred />;
