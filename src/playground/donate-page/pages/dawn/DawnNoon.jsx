import { TitleMark } from '#sections/parts/TitleMark.jsx';
import './dawn-noon.css';

/** Noon at the ashram's meal: the lines about Annadanam, read slowly, on the brightest place of the page. */
export function DawnNoon({ text }) {
  return (
    <section className="dawn-noon">
      <div className="container">
        <TitleMark name="rule-m" className="dawn-noon__rule" />
        <p className="dawn-noon__text t-statement-l">{text}</p>
      </div>
    </section>
  );
}
