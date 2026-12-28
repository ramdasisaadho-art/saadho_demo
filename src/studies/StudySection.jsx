import { useEffect, useState } from 'react';
import { FilmComes } from '#components/talks/Film.jsx';
import { FilmDark } from '#components/talks/FilmDark.jsx';
import { MarkSetContext } from '#components/icons/markSets.js';
import { ViewerZoneContext } from '#lib/viewerZone.js';
import { OWN_ZONE, pageGroups, sectionGroups } from './choiceGroups.js';
import { DesignGuard } from './DesignGuard.jsx';
import { PICKED, STUDIES } from './designs.js';
import { redrawn } from './night/icons.js';
import { repainted } from './paintings.js';
import { priced } from './process/prices.js';
import { join, useChoices, useSections } from './study.js';

/** Every name a part's design may have: the picked ones, then those under study. */
const namesOf = (picked, studied = {}) => [...new Set([...Object.keys(picked), ...Object.keys(studied)])];

/**
 * One section of a study page, in the design the address asks for, or the page's own. What else
 * there is to choose is in the page's panel (Study.jsx).
 * kind:            the section's kind
 * picked, design:   the kind's designs a page may name, each the props that make it, and this one's.
 *                   Of a section of several parts, both by part: the section is one component, and
 *                   each part's look is props to it
 * content:          its content, the same for every design
 * page:             { theme, marks }: the page's own look
 * built:            what Astro built for it to hold (its slots), by name
 */
export default function StudySection({ kind, picked, design, content, page, ...built }) {
  const choices = useChoices();
  const sections = useSections();
  const studied = STUDIES[kind] ?? {};
  const inParts = typeof design === 'object';
  // The part of the page it is, known once something of it stands there
  const [part, setPart] = useState(null);
  // The section stays as it was built; only its design changes
  const [section] = useState(() => ({
    kind,
    id: content.id,
    design,
    designs: inParts ? Object.fromEntries(Object.keys(picked).map((part) => [part, namesOf(picked[part], studied[part])])) : namesOf(picked, studied),
    content,
  }));
  useEffect(() => (part ? join({ ...section, part }) : undefined), [section, part]);

  const looks = pageGroups(choices, page);
  const groups = sectionGroups(choices, section, looks, sections);
  const names = inParts ? groups.map((group) => group.current) : [groups[0].current];
  let Design = PICKED[kind];
  let look;
  if (inParts) {
    look = Object.assign({}, ...groups.map((group) => studied[group.part]?.[group.current] ?? picked[group.part][group.current]));
  } else {
    [Design, look] = studied[names[0]] ?? [Design, picked[names[0]]];
  }

  // How a video comes in the theater isn't given to the page: it is each film's (components/talks/Film.jsx)
  const { Comes = FilmDark, ...given } = look ?? {};
  const { theme, marks, shrine, daybreak, price, tz } = looks;
  const painted = repainted(kind, content, { theme: theme.current, shrine: shrine.current, daybreak: daybreak.current });
  const redrew = redrawn(kind, painted, groups);
  const drawn = kind === 'process' ? priced(redrew, price.current) : redrew;
  const name = names.join(', ');
  return (
    <>
      {!part && <span hidden ref={(it) => it && setPart(it.closest('.page-part'))} />}
      <MarkSetContext.Provider value={marks.current}>
        <ViewerZoneContext.Provider value={tz.current === OWN_ZONE ? null : tz.current}>
          {/* Drawn anew with each design, as the page would draw it; of a section in parts, only the
              part that changes, so what was chosen and opened on it stays */}
          <DesignGuard key={inParts ? kind : name} name={name}>
            <FilmComes.Provider value={Comes}>
              <Design {...drawn} {...built} {...given} />
            </FilmComes.Provider>
          </DesignGuard>
        </ViewerZoneContext.Provider>
      </MarkSetContext.Provider>
    </>
  );
}
