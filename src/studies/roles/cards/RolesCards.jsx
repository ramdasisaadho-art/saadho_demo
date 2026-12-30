import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';

/**
 * The open roles: a card for each, which grows into the role's sheet.
 * Given what every design of the roles is (src/sections/Roles/roles.js, `read`): roles, words, places and form as RolesWall has them.
 */
export function RolesCards({ id, eyebrow, title, titleEm, intro, roles, words, places, form }) {
  return (
    <Section id={id} surface="sand" column={false}>
      <SectionHead id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} intro={intro} />
      <ul className="t-heading">
        {roles.map(({ key, title: name }) => <li key={key}>{name}</li>)}
      </ul>
    </Section>
  );
}
