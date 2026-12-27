import { TheaterSign } from '#components/talks/theater/TheaterSign.jsx';

/** Exactly what the list has: the small sign beside play. The first says its name, as the newest talk does there. */
export const sign = ({ talk, at, isFirst, isOn, enter }) => ({
  sign: <TheaterSign talk={talk} isNamed={isFirst} inert={isOn} onClick={(e) => enter(e, at ?? 0)} />,
});
