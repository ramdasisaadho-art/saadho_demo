import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { ClearGifts } from './ClearGifts.jsx';
import './clear-says.css';

const ID = 'dana';

/**
 * The right page, which the photograph lay on: what giving does in the one who gives. As the leaf lets it free there is the title and the sentence that leads
 * on; then that sentence makes room for the four gifts, and so the page rests: a title and four small names.
 */
export function ClearSays({ dana: { heading, intro, items }, onFocus }) {
  return (
    <section className="clear-says" aria-labelledby={headingId(ID)} onFocus={onFocus}>
      <div className="container clear-spread">
        <div className="clear-says__page">
          <SectionHead id={ID} title={heading} className="clear-says__head" />
          <div className="clear-says__place">
            <p className="clear-says__intro t-lede">{intro}</p>
            <ClearGifts items={items} />
          </div>
        </div>
      </div>
    </section>
  );
}
