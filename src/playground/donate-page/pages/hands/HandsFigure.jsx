import './hands-figure.css';

const DIGITS = [...'0123456789'];

/** An amount whose figures turn over to the next one, each on its own wheel. Every amount goes the same way. For the eye only: the amount is said beside it. */
export function HandsFigure({ amount }) {
  const signs = [...amount.toLocaleString('en-IN')];
  return (
    <span className="hands-figure" aria-hidden="true">
      {signs.map((sign, i) => {
        // Counted from the end: thousands stay thousands
        const place = signs.length - i;
        return /\d/.test(sign) ? (
          <span key={place} className="hands-figure__place" style={{ '--digit': Number(sign), '--place': place }}>
            <span className="hands-figure__wheel">{DIGITS.map((digit) => <span key={digit}>{digit}</span>)}</span>
          </span>
        ) : (
          <span key={`${place}${sign}`}>{sign}</span>
        );
      })}
    </span>
  );
}
