import { useEffect, useLayoutEffect, useState } from 'react';
import { parse } from 'yaml';
import intent from '/content/forms/mahashivratri-intent.yaml?raw';
import { beadInRing } from '#components/icons/brushDrawings.js';
import { showIconDesigns } from '#components/icons/iconDesign.jsx';
import { artOf } from '#components/icons/strokes.js';
import { ChoiceList } from '#forms/ChoiceList.jsx';
import { TwoWords } from '#forms/TwoWords.jsx';
import { cx } from '#lib/cx.js';
import { petal, tickedFrame } from './drawings.js';

const { completed, before } = parse(intent);
const { choices, none } = completed;
const WORDS = { ...completed, choices: choices.slice(0, 4) };
const NOTHING = [];

/** What its state says is chosen, until a press on it says otherwise. */
function useAnswer(said) {
  const answer = useState(said);
  useEffect(() => answer[1](said), [said]);
  return answer;
}

/** The form's list of answers, with another drawing for its mark; without one, the site's own. */
function answersWith(drawing) {
  const art = drawing && { __html: artOf(drawing) };
  const Mark = ({ className }) => <svg className={cx('icon', className)} viewBox="0 0 32 32" aria-hidden="true" dangerouslySetInnerHTML={art} />;
  const designs = drawing ? { choice: Mark } : {};
  return function Answers({ chosen: said = NOTHING, wrong }) {
    const [chosen, choose] = useAnswer(said);
    useLayoutEffect(() => showIconDesigns(designs), []);
    return <ChoiceList id="choice-mark" words={WORDS} chosen={chosen} error={wrong && !chosen.length && completed.missing} onChange={choose} />;
  };
}

function YesNo({ chosen = NOTHING }) {
  const [value, answer] = useAnswer(chosen.length ? chosen[0] !== none : null);
  return <TwoWords id="choice-mark-before" words={before} value={value} onChange={answer} />;
}

export default {
  part: ['program/form'],
  tab: 'The mark of an answer',
  about: 'What stands before each answer in the form, and how one sees that it is chosen.',
  names: { print: 'A tick pressed in clay', tick: 'A tick over a frame', petal: 'A petal', bead: 'A bead in a ring', either: 'Yes or no' },
  notes: {
    print: 'The empty frame is filled by a print in clay, and a tick is drawn in it, left bare. The clearest of all: one sees what is chosen from afar.',
    tick: 'The frame stays, and the brush writes a tick over its edge. The lightest; when small, less is seen of it.',
    petal: 'A petal is filled with clay and its vein is drawn. The softest, but it looks like a leaf before it says “chosen”.',
    bead: 'A bead of clay is pressed into a ring. Rings are what one knows from “choose only one”, and here one may choose several.',
    either: 'Here only one can be chosen, so it is a ring with a bead. Press the chosen one again and the bead is taken out.',
  },
  plays: ['empty', 'one'],
  uses: { print: '/programs/mahashivratri', either: '/programs/mahashivratri' },
  on: ['paper', 'sand'],
  tile: { state: 'several', width: 420 },
  states: {
    empty: {},
    near: { as: 'hover' },
    keyboard: { as: 'focus-visible' },
    one: { chosen: [choices[1]] },
    several: { chosen: [choices[0], choices[1], choices[3]] },
    none: { chosen: [none] },
    'nothing chosen': { wrong: true },
  },
  ways: [['empty', 'one'], ['one', 'several'], ['several', 'none'], ['one', 'empty']],
  versions: {
    print: answersWith(),
    tick: answersWith(tickedFrame),
    petal: answersWith(petal),
    bead: answersWith(beadInRing),
    either: YesNo,
  },
};
