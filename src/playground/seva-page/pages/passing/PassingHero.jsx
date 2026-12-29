import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PassingWindow } from './PassingWindow.jsx';
import './passing-hero.css';

/**
 * The first screen: our volunteers walking into the night, and the words in its sky. As the photograph leaves, the words stay, and its edge turns
 * them from cream on the night to ink on paper.
 * They are there twice, at the same place: the page's own, on the paper under the photograph, and a copy on it that only the eye has.
 */
export function PassingHero({ eyebrow, heading, line, button }) {
  const words = (Title, rest) => (
    <div className="passing-hero__words">
      <p className="passing-hero__eyebrow t-label">{eyebrow}</p>
      <Title className="passing-hero__title t-display">{heading}</Title>
      <p className="passing-hero__line t-lede">{line}</p>
      <Button className="passing-hero__button" href={button.to} iconAfter={<ArrowIcon />} {...rest}>
        {button.label}
      </Button>
    </div>
  );
  return (
    <div className="passing-hero">
      <PassingWindow className="passing-hero__night" photo="seva-moment-wa0056" at="50% 38%" narrow="46% 50%" eager>
        <div aria-hidden="true">{words('p', { tabIndex: -1 })}</div>
      </PassingWindow>
      <section className="passing-hero__paper">{words('h1')}</section>
    </div>
  );
}
