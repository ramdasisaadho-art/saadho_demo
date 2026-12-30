import { useRef } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { ms } from '#lib/motion.js';
import { RoleFacts } from './RoleFacts.jsx';
import { WayDown } from './WayDown.jsx';
import { layOut } from './layOut.js';
import './role-sheet.css';

/** The form's id, by which its own CSS knows it too (role-sheet.css). */
export const formIdOf = (key) => `roles-cards-form-${key}`;

/**
 * A role, opened: the site's sheet of paper (forms/sheet), grown out of the role's card, its department and title going along. The card's other
 * words set out with them and go by light, and are there again as the paper comes home: it is never blank. The sheet's order: what is
 * asked for in a few words, the role, its requirements, Apply. Only the title and the foot stay as one reads. With room the requirements stand beside the role, or
 * where that leaves the least of the paper empty (layOut.js); where they come after it, the foot says how many there are and leads to them, and back.
 * The form unfolds out of Apply, over this sheet.
 * where: what the place is called, where the role is done;  onClosing(): it begins to fold back
 * cardRef: a ref to the card;  wide: it lies across the page, its facts beside its words
 */
export function RoleSheet({ id, role, wide, words, where, form, controllerRef, cardRef, onClosing }) {
  const head = useRef(null);
  const own = useRef(null);
  const parts = useRef(null);
  const opening = useRef(null);
  const needs = useRef(null);
  const formGoes = useRef(null);
  const { card, detail } = words;
  const formId = formIdOf(role.key);

  /** Each from where it lies on the card. */
  const travel = () =>
    [...cardRef.current.querySelectorAll('[data-goes]')].map((from) => ({
      el: () => (from.dataset.goes === 'name' ? head.current : own.current.querySelector(`[data-goes="${from.dataset.goes}"]`)),
      from: () => rectOf(from),
      as: 'widen',
    }));

  /** Closed in the same breath as the form, which is still on its way into Apply: it goes by light, for Apply goes too. */
  function onState(state) {
    const dialog = document.getElementById(formId);
    if (state === 'closing' && dialog?.matches(':popover-open')) formGoes.current = dialog.animate({ opacity: 0 }, { duration: ms('--dur-go'), fill: 'forwards' });
    if (state === 'closed') formGoes.current?.cancel();
    if (state === 'closing') onClosing();
  }

  return (
    <UnfoldSheet
      id={id}
      labelledBy={`${id}-title`}
      heading={{
        id: `${id}-title`,
        ref: head,
        text: (
          <>
            <span className="roles-cards-sheet__department t-label">{role.department}</span> <span className="roles-cards-sheet__title">{role.title}</span>
          </>
        ),
      }}
      closeLabel={detail.close}
      list
      wide
      travel={travel}
      onWidth={() => layOut(parts.current)}
      controllerRef={controllerRef}
      onStateChange={onState}
      onSubmit={(e) => e.preventDefault()}
      footer={
        <>
          <div ref={own} className="roles-cards-sheet__own" aria-hidden="true">
            {role.line && <p className="t-body-s" data-goes="line">{role.line}</p>}
            <RoleFacts className="roles-cards-sheet__own-facts" role={role} where={where} words={card} data-goes="facts" data-aside={wide || undefined} />
            <span className="roles-cards-sheet__own-more t-meta t-strong" data-goes="more">
              {card.button} <ArrowIcon className="icon-arrow--sm" />
            </span>
          </div>
          <div className="roles-cards-sheet__foot" data-rise>
            <WayDown className="roles-cards-sheet__down" from={opening} to={needs} label={detail.requirements} count={role.requirements.length} back={detail.role} />
            <div className="roles-cards-sheet__apply">
              <FormButton id={formId} form={form} label={detail.apply} />
            </div>
          </div>
        </>
      }
    >
      <RoleFacts className="roles-cards-sheet__facts" role={role} where={where} words={card} data-rise />
      <div ref={parts} className="roles-cards-sheet__parts">
        <div ref={opening} className="roles-cards-sheet__opening" tabIndex={-1}>
          <p className="roles-cards-sheet__intro t-highlight" data-rise>{role.intro}</p>
          {role.about.length > 0 && (
            <div className="roles-cards-sheet__about t-body" data-rise>
              {role.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          )}
        </div>
        <div className="roles-cards-sheet__lists">
          <div className="roles-cards-sheet__does" data-rise>
            <h3 className="roles-cards-sheet__name t-label">{detail.role}</h3>
            <Points of={role.does} />
          </div>
          <section ref={needs} className="roles-cards-sheet__needs" tabIndex={-1} aria-labelledby={`${id}-needs`} data-rise>
            <h3 className="roles-cards-sheet__name t-label" id={`${id}-needs`}>
              {detail.requirements} <span className="roles-cards-sheet__count">{role.requirements.length}</span>
            </h3>
            <Points of={role.requirements} />
          </section>
        </div>
      </div>
    </UnfoldSheet>
  );
}

const Points = ({ of: points }) => (
  <ul className="roles-cards-sheet__points t-body">
    {points.map((point) => <li key={point}>{point}</li>)}
  </ul>
);
