import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import './apart-cause.css';

/** What stands after a comma in a name is said more quietly, on a line of its own. */
const inTwo = (title) => {
  const [name, ...rest] = title.split(', ');
  return [rest.length ? `${name},` : name, rest.join(', ')];
};

/** What one can give to: its name, its line and its button. All of them stand in one place, which is as high as the longest; isOn: the one that is seen. */
export function ApartCause({ slide, isOn }) {
  const [name, rest] = inTwo(slide.title);
  const [give] = slide.buttons;
  return (
    <div className="apart-cause" id={`apart-${slide.key}`} role="tabpanel" aria-labelledby={`apart-tab-${slide.key}`} data-on={isOn || undefined} inert={!isOn}>
      <h1 className="apart-cause__name">
        <span className="apart-cause__first t-display">{name}</span>
        {rest && ' '}
        {rest && <span className="apart-cause__rest t-title">{rest}</span>}
      </h1>
      <p className="apart-cause__line t-lede">{slide.line}</p>
      <div className="apart-cause__give">
        <Button iconAfter={<ArrowIcon />}>{give.label}</Button>
      </div>
    </div>
  );
}
