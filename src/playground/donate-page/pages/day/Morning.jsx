import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { HourName } from './HourName.jsx';
import './morning.css';

/** Morning: Gurudev under the trees, printed grey on the paper until the light finds his face; and beside him what an offering for the teachings carries. */
export function Morning({ hour, stream, photo }) {
  const [first, ...others] = stream.items;
  return (
    <section className="day-morning container" aria-labelledby="day-morning-title">
      <BloomPhoto photo={photo} inView sizes="(min-width: 861px) 700px, 92vw" className="day-morning__photo" />
      <div className="day-morning__words">
        <HourName>{hour}</HourName>
        <h2 className="t-title" id="day-morning-title">{stream.title}</h2>
        <p className="day-morning__first t-body">{first.text}</p>
        <ul className="day-morning__others">
          {others.map(({ title, text }) => (
            <li key={title}>
              <h3 className="t-heading">{title}</h3>
              <p className="t-body">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
