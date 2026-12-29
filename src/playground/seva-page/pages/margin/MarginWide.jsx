import { Photo } from '#components/Photo.jsx';
import { photoOf } from './photos.js';
import './margin-wide.css';

/** The page's one deep breath: a photograph as wide as the words and their right margin together. */
export const MarginWide = () => (
  <div className="seva-margin-wide container">
    <div className="seva-margin-wide__photo">
      <Photo photo={photoOf('seva-moment-8551')} style={{ objectPosition: '40% 62%' }} sizes="(min-width: 1200px) 58rem, 100vw" />
    </div>
  </div>
);
