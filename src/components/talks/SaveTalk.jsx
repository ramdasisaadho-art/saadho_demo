import { save, useKept } from './kept.js';
import { SwapWords } from './SwapWords.jsx';
import { TalkTool } from './TalkTool.jsx';
import { useTalksContext } from './TalksContext.js';
import './save-talk.css';

/** Puts something by for later, or takes it off again. isSaved, save(): it is; a press.  bare: its sign alone (TalkTool) */
export function SaveTool({ isSaved, save, bare }) {
  const { words } = useTalksContext();
  return (
    <TalkTool icon="save" bare={bare} className="save-talk" data-yields aria-pressed={isSaved} aria-label={words.talk.save} onClick={save}>
      {bare !== true && <SwapWords words={words.talk.save} others={words.talk.saved} isOther={isSaved} />}
    </TalkTool>
  );
}

/** A talk, on this device. The feature "save". */
export const SaveTalk = ({ talk, bare }) => <SaveTool isSaved={useKept((kept) => kept.saved.includes(talk.id))} save={() => save(talk.id)} bare={bare} />;
