import { useId } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import { NamesPicture } from './NamesPicture.jsx';
import { parted, PICTURES } from './pictures.js';
import './names-line.css';

/**
 * One name with its photograph among its words, and what it opens to: the cause's line, its button, and where there is more to read about it. Of the
 * ashram's two lines (words.js) it is the one that says what giving does.
 */
export function NamesLine({ slide, isOpen, isParted, onPress }) {
  const id = useId();
  const picture = PICTURES[slide.key];
  const [before, after] = parted(slide.title, picture);
  const [give, more] = slide.buttons;
  return (
    <li className={cx('names-line', isOpen && 'is-open', isParted && 'is-parted')}>
      <h2 className="names-line__head">
        <button type="button" className="names-line__name t-title-s" aria-expanded={isOpen} aria-controls={id} onClick={() => onPress(slide.key)}>
          <span className="names-line__before" data-glides>
            {before}
          </span>{' '}
          <span className="names-line__place">
            <NamesPicture picture={picture} isWhole={isOpen} />
          </span>
          <span className="names-line__after" data-glides>
            {after}
          </span>
        </button>
      </h2>
      <div className="names-line__body" id={id} data-body inert={!isOpen}>
        <p className="names-line__says t-body">{slide.lineOr ?? slide.line}</p>
        <div className="names-line__calls">
          <Button iconAfter={<ArrowIcon />}>{give.label}</Button>
          {more && (
            <Button variant="text" href={more.to} onClick={(e) => e.preventDefault()}>
              {more.label}
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}
