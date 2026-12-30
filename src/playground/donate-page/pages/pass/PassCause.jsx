import { cx } from '#lib/cx.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Facts } from '../../given/Facts.jsx';

/**
 * One thing one can give to, once it is chosen: its name, its line, what the campaign has besides (small), and its own button.
 * isAway: it can't be reached now; not before script is there, for without script all of them are to be read
 */
export function PassCause({ id, slide, isOn, isAway }) {
  return (
    <div id={id} className={cx('pass-hero__says pass-cause', isOn && 'is-on')} inert={isAway}>
      <h2 className="pass-cause__name t-heading-l">{slide.title}</h2>
      <p className="pass-cause__line t-body">{slide.line}</p>
      {slide.last && (
        <div className="pass-cause__small t-body-s">
          <p>{slide.last}</p>
          <Facts facts={slide.facts} />
        </div>
      )}
      <p className="pass-cause__ways">
        {slide.buttons.map((button) =>
          button.gift ? <Button key={button.label} iconAfter={<ArrowIcon />}>{button.label}</Button> : <Button key={button.label} variant="text" href={button.to}>{button.label}</Button>,
        )}
      </p>
    </div>
  );
}
