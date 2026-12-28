import { parse } from 'yaml';
import file from '/content/talks/the-mask-has-become-your-identity.yaml?raw';
import { pageWords } from '../tools/shared/talkToRead.js';
import { QuestionMark } from './QuestionMark.jsx';
import { StudyMark } from './StudyMark.jsx';
import { flame } from '#studies/icons/penDrawings.js';
import { bullets, invitations } from '#studies/icons/questionMarks.js';
import { useDrawing } from './useDrawing.js';
import { brush } from './useIconChoices.js';
import './question-choices.css';

const { questions } = parse(file);
const words = pageWords.talk;
const before = { title: 'Small flame', art: flame.art };
const small = { before, dialogue: invitations.dialogue, ...bullets };
const large = { before, ...invitations };

const choices = (title, marks, selected, choose) => (
  <div className="question-choices__options" role="group" aria-label={title}>
    {Object.entries(marks).map(([key, mark]) => (
      <button key={key} className="question-choices__button t-meta" aria-pressed={key === selected} onClick={() => choose(key)}>
        <span><QuestionMark mark={mark} size={34} /></span>
        {mark.title}
      </button>
    ))}
  </div>
);

export function QuestionChoices() {
  const [bullet, setBullet] = useDrawing('bullet', small, 'dialogue');
  const [invite, setInvite] = useDrawing('invite', large, 'dialogue');
  return (
    <div className="question-choices">
      <section>
        {choices('Question marker', small, bullet, setBullet)}
        <div className="question-choices__paper">
          <h2 className="t-label">{words.asked}</h2>
          <ul>
            {questions.map((question) => (
              <li key={question} className="question-choices__item t-statement-s">
                <span><QuestionMark mark={small[bullet]} size={15} /></span>
                {question}
              </li>
            ))}
          </ul>
          <div className="question-choices__less t-meta">{words.askedLess} <StudyMark name="down" column={brush} reverse /></div>
        </div>
      </section>
      <section>
        {choices('Invitation marker', large, invite, setInvite)}
        <div className="question-choices__paper question-choices__invitation">
          <div className="question-choices__art"><QuestionMark mark={large[invite]} size={40} /></div>
          <h2 className="t-heading">{words.question}</h2>
          <span className="question-choices__ask t-label">{words.ask}</span>
        </div>
      </section>
    </div>
  );
}
