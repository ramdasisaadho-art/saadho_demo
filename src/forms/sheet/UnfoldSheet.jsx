import { createRef, useMemo } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { useUnfoldSheet } from './useUnfoldSheet.js';
import './unfold-sheet.css';

/**
 * The sheet of paper a form opens on: a modal dialog that unfolds from the button that was pressed
 * and folds back into it, glides to fit what is on it, and on a phone stands at the foot of the
 * screen, where it can be pulled down. It knows nothing of what it holds.
 *
 * heading:  { id, text, variant?: 'label', hidden?, ref? }; when: a quiet line under it
 * footer:   what stands under the scrolling part (PanelAction)
 * list:     it holds a long list, which keeps clear of the title as it scrolls
 * wide:     it lies across the page, in its middle under the header, and not on its button: for a sheet that
 *           holds columns. On a narrow screen it stands at the foot as every other.
 *           'column': as wide as the page's own column, and no mist: the page stays as it is around it
 * ground:   what lies on the paper from edge to edge, under its title, body and foot: a photograph as tall as the sheet, creases.
 *           The others leave it room beside them (--hp-beside) or, across the top, over them (--hp-over); --hp-signs is the
 *           colour of the close button and the grip where they lie on it. Set on the sheet's id
 * paper:    false, and the paper and its shadow go by light; what lies on it stays
 * busy, error: the form is on its way, or couldn't be sent
 * controllerRef: given the sheet's controls (UnfoldMotion): open(anchor), close(), change(edit)…
 * The rest is its motion:
 *   travel(anchor)  what goes along with the paper: [{ el, from, as: 'move' | 'widen' | 'stretch' }]
 *   bare            its button is words without a body, so the paper appears around them
 *   swapWords()     { from, to }: the button's words turning into others on the way
 *   onStateChange(state) 'opening' | 'open' | 'closing' | 'closed'; onClosed(); onWidth(): it was
 *                   given another width, before its height is measured
 */
export function UnfoldSheet({
  id, labelledBy, heading, when, closeLabel, formId, list, wide, ground, paper = true, busy, error, onSubmit, footer, children, controllerRef, ...motion
}) {
  const parts = useMemo(() => Object.fromEntries(
    ['dialog', 'air', 'lift', 'shadow', 'window', 'card', 'ground', 'head', 'closeButton', 'scroll', 'bodyContent', 'foot']
      .map((key) => [key, createRef()]),
  ), []);
  useUnfoldSheet(parts, controllerRef, { ...motion, wide });
  return (
    <dialog className={cx('hp', list && 'hp--list')} data-wide={wide || undefined} data-paper={paper ? undefined : 'gone'} id={id} ref={parts.dialog} aria-labelledby={labelledBy}>
      <div className="hp__air" ref={parts.air} aria-hidden="true" />
      <div className="hp__lift" ref={parts.lift}>
        <div className="hp__shadow" ref={parts.shadow} />
        <div className="hp__window" ref={parts.window}>
          <div className="hp__card" ref={parts.card}>
            {ground && <div className="hp__ground" ref={parts.ground}>{ground}</div>}
            <div className="hp__head" ref={parts.head}>
              <span className="hp__grip" aria-hidden="true" />
              <button
                type="button"
                className="hp__close"
                ref={parts.closeButton}
                aria-label={closeLabel}
                onClick={() => controllerRef.current.close()}
                data-rise
                data-stay
              >
                <PenIcon name="close" />
              </button>
              <h2
                id={heading.id}
                ref={heading.ref}
                hidden={heading.hidden}
                className={cx('hp__title', heading.variant === 'label' ? 't-label' : 't-heading')}
                data-rise
                data-stay
              >
                {heading.text}
              </h2>
              {when && <p className="hp__when t-body-s" data-rise>{when}</p>}
            </div>
            <div className="hp__scroll no-bar" ref={parts.scroll}>
              <div ref={parts.bodyContent}>
                <form id={formId} onSubmit={onSubmit} noValidate aria-busy={busy || undefined} inert={busy}>
                  {children}
                  {error && <p className="hp__error t-meta" role="alert">{error}</p>}
                </form>
              </div>
            </div>
            <div className="hp__foot" data-stay ref={parts.foot}>{footer}</div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
