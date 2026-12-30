import { Photo } from '#components/Photo.jsx';
import { GiftButton } from './GiftButton.jsx';
import { HourName } from './HourName.jsx';
import './late-light.css';

/**
 * Late light: what giving does in the one who gives, four lines that come into full ink as one reaches each. Then the ashram, with the evening's flowers.
 * dana: the words of the inner power;  ashram: its slide, { title, line, lineOr, buttons }
 */
export function LateLight({ ref, hour, dana, ashram, photo, onGive }) {
  return (
    <div className="day-late" ref={ref}>
      <section className="day-late__giver container" aria-labelledby="day-late-title">
        <header className="day-late__head">
          <HourName>{hour}</HourName>
          <h2 className="t-title" id="day-late-title">{dana.heading}</h2>
          <p className="t-lede">{dana.intro}</p>
        </header>
        <ol className="day-late__gifts">
          {dana.items.map(({ title, hindi, text }) => (
            <li key={title} className="day-late__gift">
              <h3 className="t-title">
                {title} <span className="day-late__hindi" lang="hi">{hindi}</span>
              </h3>
              <p className="t-body">{text}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="day-late__ashram container" aria-labelledby="day-ashram-title">
        <div className="day-late__photo">
          <Photo photo={photo} sizes="(min-width: 1280px) 1200px, 94vw" />
        </div>
        <h2 className="t-title" id="day-ashram-title">{ashram.title}</h2>
        <div className="day-late__say">
          <p className="t-body">{ashram.lineOr}</p>
          {ashram.buttons.map((button) => <GiftButton key={button.label} button={button} onGive={onGive} />)}
        </div>
      </section>
    </div>
  );
}
