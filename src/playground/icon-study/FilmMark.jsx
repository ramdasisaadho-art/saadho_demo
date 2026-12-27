import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { TheaterIcon } from '#components/talks/theater/TheaterIcon.jsx';
import { films } from '#studies/icons/filmMarks.js';

export function FilmMark({ variant, kind, size = 19 }) {
  if (variant === 'site') {
    return kind === 'play'
      ? <span style={{ width: size * 15 / 19 }}><PlayIcon /></span>
      : <span style={{ '--pen': `${size}px` }}><TheaterIcon /></span>;
  }
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32"
      dangerouslySetInnerHTML={{ __html: films[variant][kind] }}
    />
  );
}
