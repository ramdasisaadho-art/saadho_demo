import { save, useKept } from './kept.js';
import { SwapWords } from './SwapWords.jsx';
import { TalkTool } from './TalkTool.jsx';
import { useTalksContext } from './TalksContext.js';
import './save-talk.css';

/** Puts a talk by for later, on this device, or takes it off again. The feature "save".
    bare: its sign alone (TalkTool) */
export function SaveTalk({ talk, bare }) {
  const { words } = useTalksContext();
  const isSaved = useKept((kept) => kept.saved.includes(talk.id));
  return (
    <TalkTool icon="save" bare={bare} className="save-talk" data-yields aria-pressed={isSaved} aria-label={words.talk.save} onClick={() => save(talk.id)}>
      {bare !== true && <SwapWords words={words.talk.save} others={words.talk.saved} isOther={isSaved} />}
    </TalkTool>
  );
}
