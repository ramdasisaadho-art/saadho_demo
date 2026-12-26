import valley from '#assets/paintings/valley-at-dusk.webp?url';
import './valley.css';

/** Night over a painted valley, which becomes the page: it goes down by --sinks as more stands in the night. */
export const Valley = () => (
  <div className="valley" aria-hidden="true">
    <div className="valley__dawn">
      <img src={valley} alt="" />
    </div>
  </div>
);
