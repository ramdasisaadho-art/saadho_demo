import { TheaterSign } from '#components/talks/theater/TheaterSign.jsx';
import { MomentWay } from './MomentWay.jsx';
import './time.css';

/** The sign says where it leads: "Theater 1:35". With that on the picture nothing has to stand over his words. */
export const time = ({ talk, tells, at, isOn, enter, from }) => ({
  sign: <TheaterSign talk={talk} isNamed at={at && tells.at} inert={isOn} onClick={(e) => enter(e, at ?? 0)} />,
  line: at === undefined ? undefined : { lead: null },
  under: at === undefined ? undefined : (line) => <div className="time-says">{line}</div>,
  moment: (one) => <MomentWay {...one} onClick={(e) => enter(e, from(one.at))} />,
});
