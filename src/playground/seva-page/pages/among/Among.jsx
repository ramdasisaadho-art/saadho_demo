import { AmongHero } from '#sections/AmongHero/AmongHero.jsx';
import { ClosingAmong } from '#sections/Closing/ClosingAmong.jsx';
import { PeopleRow } from '#sections/People/PeopleRow.jsx';
import { placed } from '#sections/People/placed.js';
import { RolesWall } from '#sections/Roles/RolesWall.jsx';
import { SceneSheet } from '#sections/SceneSheet/SceneSheet.jsx';
import { WaysBoard } from '#sections/Ways/WaysBoard.jsx';
import { APPLY } from '../../given/apply.js';
import { FILM } from '../../given/Video.jsx';
import { photoOf, ROLES_WALL, sectionOf } from './photos.js';
import { sentencesOf } from './sentences.js';

export const theme = 'dusk';

const callOf = ({ label, to }) => ({ label, href: to });
const HERO = sectionOf('AmongHero', 'Photo');
const [A, B, C, D, WIDE] = HERO.tags.map(photoOf);
const PEOPLE = sectionOf('People', 'Person').tags;
const [CLOTH] = sectionOf('SceneSheet', 'Photo').tags;
const WAYS = sectionOf('Ways', 'Photo').tags;
const AROUND = sectionOf('Closing', 'Photo').tags;

/**
 * One of many: the design that was picked, and is the site's page (/seva, content/pages/seva.mdx). All its parts are the site's own, src/sections;
 * here they are given the words every design has, the photographs the page names, and as many roles as the piece's state says.
 */
export default function Among({ words, roles }) {
  const { hero, why, transforms, sadhana, ways, closing } = words;
  const { eyebrowHindi, photo, position, positionNarrow, zoom, keeps } = HERO.attrs;
  return (
    <main>
      <div className="page-part">
        <AmongHero
          title={hero.heading}
          eyebrow={hero.eyebrow}
          eyebrowHindi={eyebrowHindi}
          lede={hero.line}
          cta={callOf(hero.button)}
          photo={photoOf({ name: photo, position, positionNarrow })}
          zoom={Number(zoom)}
          keeps={keeps}
          why={{ title: why.heading, text: sentencesOf(why.text, [3, 3, 1]) }}
          wall={[A, B, C, D]}
          wide={WIDE}
        />
      </div>
      <div className="page-part">
        <PeopleRow
          id="transforms"
          eyebrow={transforms.eyebrow}
          title={transforms.heading}
          intro={transforms.intro}
          items={transforms.items.map(({ title, text }, i) => ({ title, text, person: { photo: photoOf({ ...PEOPLE[i], name: PEOPLE[i].photo }), ...placed(PEOPLE[i]) } }))}
          video={{ film: FILM, label: transforms.video.watch, title: transforms.video.title, href: transforms.video.href }}
        />
      </div>
      <div className="page-part">
        <SceneSheet id="sadhana" eyebrow={sadhana.eyebrow} title={sadhana.heading} steps={sentencesOf(sadhana.text, [3, 1, 2, 2])} photo={photoOf(CLOTH)} earlier="Previous" later="Next" />
      </div>
      <div className="page-part">
        <WaysBoard id="ways" eyebrow={ways.eyebrow} title={ways.heading} intro={ways.intro} items={ways.items.map((way, i) => ({ ...way, photo: photoOf(WAYS[i]) }))} cta={callOf(ways.button)} />
      </div>
      <div className="page-part">
        <RolesWall id="roles" eyebrow={words.roles.eyebrow} title={words.roles.heading} intro={words.roles.intro} roles={roles} {...ROLES_WALL} form={APPLY} />
      </div>
      <div className="page-part">
        <ClosingAmong text={closing.heading} note={closing.line} cta={callOf(closing.button)} photos={AROUND.map(photoOf)} />
      </div>
    </main>
  );
}
