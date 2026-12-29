import { FieldHero } from './FieldHero.jsx';
import { FieldWhy } from './FieldWhy.jsx';
import { FieldTransforms } from './FieldTransforms.jsx';
import { FieldSadhana } from './FieldSadhana.jsx';
import { FieldWays } from './FieldWays.jsx';
import { FieldRoles } from './FieldRoles.jsx';
import { FieldClosing } from './FieldClosing.jsx';

export const theme = 'dusk';

/** In the field: photographs lead, paper and sand take turns under them, and each open role is a card that grows into its sheet. */
export default function Field({ words, roles, applyTo }) {
  return (
    <main>
      <div className="page-part"><FieldHero {...words.hero} /></div>
      <div className="page-part"><FieldWhy {...words.why} /></div>
      <div className="page-part"><FieldTransforms {...words.transforms} /></div>
      <div className="page-part"><FieldSadhana {...words.sadhana} /></div>
      <div className="page-part"><FieldWays {...words.ways} /></div>
      <div className="page-part"><FieldRoles words={words.roles} roles={roles} applyTo={applyTo} /></div>
      <div className="page-part"><FieldClosing {...words.closing} /></div>
    </main>
  );
}
