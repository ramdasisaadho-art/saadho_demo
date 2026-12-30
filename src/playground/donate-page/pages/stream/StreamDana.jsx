import { StreamGifts } from './StreamGifts.jsx';
import './stream-dana.css';

/**
 * What giving does, on the page's own paper: the title, the picture of the one who gives, and the four gifts, each a word in Hindi and its name.
 * slot: a ref to the picture's place, which the stream comes to (useFlows.js);  giver: the photograph
 */
export function StreamDana({ heading, items, giver, slot }) {
  return (
    <section className="stream-dana" aria-labelledby="stream-dana-title">
      <div className="container stream-dana__in">
        <div className="stream-dana__words">
          <h2 className="t-title" id="stream-dana-title">{heading}</h2>
          <StreamGifts items={items} />
        </div>
        <div className="stream-dana__slot" ref={slot}>
          <img src={giver.src} alt={giver.alt} width={giver.width} height={giver.height} />
        </div>
      </div>
    </section>
  );
}
