import { withIconDesign } from '#components/icons/iconDesign.jsx';
import '#components/icons/pen-icon.css';

/** The theater's sign, in a pen's line as the other tools have (PenIcon): a wide screen, and the words under it. */
export const TheaterIcon = withIconDesign(({ className = '' }) => (
  <svg className={`pen-icon ${className}`} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
    <path d="M2.2 2.7C7.3 2.3 12.8 2.3 17.8 2.7 18.1 4.9 18.1 7.3 17.8 9.6 12.8 10 7.3 10 2.3 9.6 1.9 7.3 1.9 4.9 2.2 2.7Z" />
    <path d="M2.2 13.7Q10 13.1 17.7 13.6" />
    <path d="M2.3 17.4Q6.6 16.9 11.2 17.3" />
  </svg>
), () => 'theater');
