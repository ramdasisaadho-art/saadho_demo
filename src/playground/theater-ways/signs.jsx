import { TheaterSign } from '#components/talks/theater/TheaterSign.jsx';
import { TheaterAtFoot, UnderFilm } from '#components/talks/theater/UnderFilm.jsx';

/* The site's own, given what this piece's cards know of a press */
const Sign = ({ talk, isLead, enter, way }) => <TheaterSign talk={talk} isNamed={isLead} ref={way} onClick={enter} />;
const Under = ({ talk, enter, way, readOn }) => <UnderFilm talk={talk} way={{ ref: way, onClick: enter }} onRead={readOn} />;
export const AtFoot = ({ talk, enter }) => <TheaterAtFoot talk={talk} way={{ onClick: enter }} />;

export const signs = { name: 'signs', near: '.theater-sign', On: Sign, Under, Foot: AtFoot };
