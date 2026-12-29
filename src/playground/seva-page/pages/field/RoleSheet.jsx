import { useLayoutEffect, useRef } from 'react';
import { FormButton } from '#forms/FormButton.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { ms } from '#lib/motion.js';
import { RoleFacts } from './RoleFacts.jsx';
import { WayDown } from './WayDown.jsx';
import './role-sheet.css';

/**
 * A role, opened: the site's sheet of paper (forms/sheet), grown out of the role's card, its department and title going along. Its order: what is
 * asked for in a few words, the role, its requirements, Apply. With room the requirements stand beside the role; on a narrow screen
 * they come after it, and the foot, which stays, says how many there are and leads to them. The form unfolds out of Apply, over this sheet.
 * cardHead: a ref to the card's department and title, where those of the sheet come from
 */
export function RoleSheet({ id, role, words, form, controllerRef, cardHead, onStateChange }) {
  const head = useRef(null);
  const needs = useRef(null);
  const formGoes = useRef(null);
  const { detail } = words;
  const formId = `${id}-form`;

  // STOPGAP: the sheet takes what it comes from for a pill, round at both ends (UnfoldMotion.origin). A card has its own corners. On the site
  // the sheet would ask the button for them, and this goes
  useLayoutEffect(() => {
    const sheet = controllerRef.current;
    Object.defineProperty(sheet, 'origin', {
      get: () => ({ ...rectOf(sheet.anchor.button), r: parseFloat(getComputedStyle(sheet.anchor.button).borderTopLeftRadius) }),
    });
  }, [controllerRef]);

  /** Closed in the same breath as the form, which is still on its way into Apply: it goes by light, for Apply goes too. */
  function onState(state) {
    const dialog = document.getElementById(formId);
    if (state === 'closing' && dialog?.matches(':popover-open')) formGoes.current = dialog.animate({ opacity: 0 }, { duration: ms('--dur-go'), fill: 'forwards' });
    if (state === 'closed') formGoes.current?.cancel();
    onStateChange(state);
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
            <span className="field-role__department t-label">{role.department}</span> <span className="field-role__title">{role.title}</span>
          </>
        ),
      }}
      when={<RoleFacts className="field-role__facts" role={role} words={words} />}
      closeLabel={detail.close}
      wide
      travel={() => [{ el: () => head.current, from: () => rectOf(cardHead.current), as: 'widen' }]}
      controllerRef={controllerRef}
      onStateChange={onState}
      onSubmit={(e) => e.preventDefault()}
      footer={
        <div className="field-role__foot" data-rise>
          <WayDown className="field-role__down" to={needs} label={detail.requirements} count={role.requirements.length} />
          <div className="field-role__apply">
            <FormButton id={formId} form={form} label={detail.apply} />
          </div>
        </div>
      }
    >
      <div className="field-role">
        <div className="field-role__what">
          <p className="field-role__intro t-highlight" data-rise>{role.intro}</p>
          <div data-rise>
            <h3 className="field-role__name t-label">{detail.role}</h3>
            <Points of={role.does} />
          </div>
        </div>
        <section ref={needs} className="field-role__needs" tabIndex={-1} aria-labelledby={`${id}-needs`} data-rise>
          <h3 className="field-role__name t-label" id={`${id}-needs`}>
            {detail.requirements} <span className="field-role__count">{role.requirements.length}</span>
          </h3>
          <Points of={role.requirements} />
        </section>
      </div>
    </UnfoldSheet>
  );
}

const Points = ({ of: points }) => (
  <ul className="field-role__points t-body">
    {points.map((point) => <li key={point}>{point}</li>)}
  </ul>
);
