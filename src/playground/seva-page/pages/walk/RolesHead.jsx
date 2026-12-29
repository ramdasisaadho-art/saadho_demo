import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { PaperPhoto } from './PaperPhoto.jsx';
import { photoOf } from './photos.js';
import './roles-head.css';

/** The head of the roles, in the sky over our volunteers, who walk towards a camp. words: `roles` */
export function RolesHead({ eyebrow, heading, intro }) {
  return (
    <div className="walk-roles-head">
      <SectionHead id="roles" className="walk-roles-head__words" eyebrow={eyebrow} title={heading} intro={intro} />
      <PaperPhoto className="walk-roles-head__scene" photo={photoOf('seva-moment-8551', 'var(--frame)')} sizes="(min-width: 821px) 100vw, 200vw" />
    </div>
  );
}
