import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { photoOf } from './photos.js';
import './passing-closing.css';

/** The page's last words, on the last large photograph. These go with it: the way ends here. */
export function PassingClosing({ heading, line, button }) {
  return (
    <section className="passing-closing" data-nav="dark" aria-labelledby="closing-title">
      <Photo photo={photoOf('seva-moment-8520')} className="passing-closing__photo" style={{ objectPosition: undefined }} />
      <div className="passing-closing__words">
        <h2 className="passing-closing__heading t-title" id="closing-title">{heading}</h2>
        <p className="passing-closing__line t-lede">{line}</p>
        <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
      </div>
    </section>
  );
}
