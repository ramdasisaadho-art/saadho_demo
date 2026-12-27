import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowIcon, InkLine } from '#components/icons/BrushIcons.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { usePersonFields } from '#forms/fields/usePersonFields.js';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { AnsweredLine } from './AnsweredLine.jsx';
import { ChoiceList } from './ChoiceList.jsx';
import { PanelAction } from './PanelAction.jsx';
import { PanelResult } from './PanelResult.jsx';
import { PartsLine } from './PartsLine.jsx';
import { RuledQuestion } from './RuledQuestion.jsx';
import { TwoWords } from './TwoWords.jsx';
import { useApplication } from './useApplication.js';
import { useFoldingQuestion } from './useFoldingQuestion.js';
import { usePanelSubmission } from './usePanelSubmission.js';
import './apply-panel.css';

// Its parts, one after another. Each answered one is a line over the next
const [PERSON, PATH, INTENTION] = [0, 1, 2];
const PARTS = 3;
const ASKS = ['name', 'email', 'phone', 'birth', 'city', 'country'];

/**
 * An application to a program (a form of the kind 'apply'): who someone is, their path, their intention, a part at a
 * time on the one sheet. An answered part folds to a line, its words going there from where they were written, and
 * opens again at a press; from there one goes straight back to where one had come. The pill it opens from becomes the
 * button that leads on.
 * Drawn by FormButton, which says what its props are.
 */
export function ApplyPanel({ id, form, label, controllerRef, onStateChange }) {
  const { words, shared } = form;
  const formId = `${id}-form`;
  const titleId = `${id}-title`;
  const doneId = `${id}-done`;
  const pill = useRef(null);
  const faces = { opener: useRef(null), next: useRef(null), send: useRef(null), done: useRef(null) };
  const strokes = useRef(null);
  const doneTitle = useRef(null);
  const folds = [useRef(null), useRef(null)];
  const parts = [useRef(null), useRef(null), useRef(null)];
  const turning = useRef(false);
  const [application, answer, clear] = useApplication(form.name);
  const { part, reached, completed, before, intention } = application;
  const [isMissing, setIsMissing] = useState(false);
  const [sent, setSent] = useState(false);
  const details = usePersonFields(ASKS);
  const paper = useFoldingQuestion(controllerRef, { steady: true });
  const submission = usePanelSubmission(form.name, controllerRef);
  const face = sent ? 'done' : part === INTENTION ? 'send' : 'next';
  const content = Object.fromEntries(ASKS.map((key) => [key, { ...shared.fields[key], label: words.labels?.[key] ?? shared.fields[key].label }]));

  /** To another part. byKeys: with the keyboard, which is shown where it is then */
  async function go(to, byKeys) {
    if (turning.current || submission.busy) return;
    turning.current = true;
    const sheet = controllerRef.current;
    const [first, last] = [Math.min(part, to), Math.max(part, to)];
    const goes = folds.slice(first, last).map((fold) => fold.current);
    const changed = await sheet.change(() => {
      flushSync(() => {
        answer({ part: to, reached: Math.max(reached, to) });
        setIsMissing(false);
      });
      if (to === INTENTION) paper.fit();
      sheet.scroll.scrollTop = 0;
    }, {
      leaving: sheet.lines.filter((el) => goes.includes(el) || !(el === strokes.current || el.matches('[data-stay]'))),
      steady: true,
      carry: first === PERSON ? ['name', 'name-line', 'city'] : ['completed'],
    });
    turning.current = false;
    if (changed && sheet.state === 'open') enter(to, byKeys);
  }

  // The part's own name is read out with what is focused in it. A finger's keyboard doesn't come up unasked. A field is
  // ringed however it was reached (its line is inked), all else only after the keyboard
  function enter(to, byKeys) {
    const region = parts[to].current;
    const target = matchMedia('(pointer: fine)').matches ? region.querySelector('[data-first]') : region;
    const isField = target.matches('input:not([type="checkbox"]), textarea');
    target.focus({ preventScroll: true, ...(!byKeys && !isField && { focusVisible: false }) });
  }

  function onSubmit(e) {
    e.preventDefault();
    if (submission.busy || turning.current || sent) return;
    const byKeys = Boolean(document.activeElement?.matches(':focus-visible'));
    if (part === PATH && !completed.length || part === INTENTION && !intention.trim()) {
      setIsMissing(true);
      parts[part].current.querySelector('[data-first]').focus();
      return;
    }
    if (part === PATH) return go(INTENTION, byKeys);
    const person = details.validate();
    if (part === PERSON) return person && go(Math.max(reached, PATH), byKeys);
    // Another form of the page may have changed the details since
    if (!person) return go(PERSON, true);
    submission.submit({ ...person, completed, before, intention: intention.trim() }, async () => {
      const sheet = controllerRef.current;
      const changed = await sheet.change(() => flushSync(() => setSent(true)), { leaving: sheet.lines });
      if (changed && sheet.state === 'open') doneTitle.current.focus({ preventScroll: true });
    });
  }

  function onWrite({ target }) {
    answer({ intention: target.value });
    if (target.value.trim()) setIsMissing(false);
    paper.onInput();
    // Where a keyboard leaves little room, the line one writes on stays in sight
    const { scroll } = controllerRef.current;
    if (target.selectionEnd === target.value.length) scroll.scrollTop = scroll.scrollHeight;
  }

  // Once it is sent, the next to open it is somebody else: each person has a form of their own
  function onClosed() {
    submission.reset();
    if (!sent) return;
    setSent(false);
    setIsMissing(false);
    clear();
    details.clear();
  }

  const partProps = (n) => ({
    ref: parts[n],
    className: 'apply-panel__part',
    role: 'group',
    'aria-label': words.part.replace('{n}', n + 1).replace('{all}', PARTS),
    tabIndex: -1,
    hidden: sent || part !== n,
  });
  const foldProps = (n) => ({
    ref: folds[n],
    className: 'apply-panel__fold t-body',
    edit: words.edit,
    hidden: sent || part <= n,
    onClick: (e) => go(n, e.detail === 0),
    'data-rise': true,
    'data-stay': true,
  });

  return (
    <UnfoldSheet
      id={id}
      labelledBy={sent ? doneId : titleId}
      heading={{ id: titleId, text: words.title, hidden: sent }}
      when={!sent && part === PERSON && words.byline}
      formId={formId}
      controllerRef={controllerRef}
      onStateChange={onStateChange}
      onClosed={onClosed}
      onWidth={paper.fit}
      closeLabel={shared.close}
      travel={({ button }) => [{ el: () => pill.current, from: () => rectOf(button), as: 'widen' }]}
      swapWords={() => ({ from: faces.opener.current, to: faces[face].current })}
      busy={submission.busy && !sent}
      error={!sent && submission.failed ? shared.failure : undefined}
      onSubmit={onSubmit}
      footer={
        <>
          <PanelAction
            ref={pill}
            type={sent ? 'button' : 'submit'}
            form={formId}
            onClick={sent ? () => controllerRef.current.close() : undefined}
            face={face}
            busy={submission.busy && !sent}
            sending={shared.sending}
            faces={{
              opener: { label, icon: <ArrowIcon />, ref: faces.opener },
              next: { label: words.continue, icon: <ArrowIcon />, ref: faces.next },
              send: { label: words.send, icon: <ArrowIcon />, ref: faces.send },
              done: { label: shared.close, ref: faces.done },
            }}
          />
          <PartsLine ref={strokes} all={PARTS} at={part} hidden={sent} />
        </>
      }
    >
      <AnsweredLine {...foldProps(PERSON)}>
        <span className="apply-panel__said">
          <span className="apply-panel__first" data-carry="name">{details.values.name}</span>
          <span className="apply-panel__comma">,</span>
          <span className="apply-panel__second" data-carry="city">{details.values.city}</span>
        </span>
        <InkLine className="ink-line--writing" data-carry="name-line" />
      </AnsweredLine>
      <AnsweredLine {...foldProps(PATH)}>
        <span className="apply-panel__said">
          {completed[0] === words.completed.none
            ? <span className="apply-panel__first">{words.completed.noneYet}</span>
            : <span className="apply-panel__first" data-carry="completed">{completed[0]}</span>}
          {completed.length > 1 && <span className="apply-panel__more">{words.completed.more.replace('{n}', completed.length - 1)}</span>}
        </span>
        <InkLine className="ink-line--writing" />
      </AnsweredLine>

      <div {...partProps(PERSON)}>
        <p className="apply-panel__note t-body-s" data-rise>{words.note}</p>
        <PersonFields id={id} content={content} {...details} first />
      </div>

      <div {...partProps(PATH)}>
        <ChoiceList
          id={`${id}-completed`}
          words={words.completed}
          chosen={completed}
          error={isMissing && words.completed.missing}
          onChange={(next) => {
            answer({ completed: next });
            setIsMissing(false);
          }}
        />
        <TwoWords id={`${id}-before`} words={words.before} value={before} onChange={(next) => answer({ before: next })} />
      </div>

      <div {...partProps(INTENTION)}>
        <p className="apply-panel__question t-statement-s" id={`${id}-asked`} data-rise>{words.intention.question}</p>
        <div data-rise>
          <RuledQuestion
            id={`${id}-intention`}
            name="intention"
            refs={paper.refs}
            value={intention}
            content={words.intention}
            labelledBy={`${id}-asked`}
            error={isMissing}
            onInput={onWrite}
            onScroll={paper.onScroll}
          />
        </div>
      </div>

      <PanelResult id={doneId} titleRef={doneTitle} hidden={!sent} content={words.done} />
    </UnfoldSheet>
  );
}
