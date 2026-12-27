import { write } from '../tools/address.js';
import { ControlChoices } from './ControlChoices.jsx';
import { FilmChoices } from './FilmChoices.jsx';
import { QuestionChoices } from './QuestionChoices.jsx';
import { SocialChoices } from './SocialChoices.jsx';
import './icon-study.css';

const pages = {
  questions: ['Questions', 'Questions & invitations', 'Choose a small mark for the list and a larger one for the invitation. The two choices are independent.'],
  social: ['Footer', 'Social icons', 'Choose a row to see all five icons beneath the Saadho wordmark.'],
  theater: ['Play & Theater', 'Play & Theater', 'Choose a name for a pair, or mix the two columns. The same icons appear with and without the Theater label.'],
  share: ['Share', 'The Share icon', 'Choose a drawing to try it with the Brush set, alone beside a sentence and with its label under a talk.'],
  compare: ['All controls', 'Arrows & everyday icons', 'Choose a whole column or an individual icon. “Site” shows the current drawings.'],
};

const study = (view) => function IconStudy({ on }) {
  const night = on === 'night';
  return (
    <div className="icon-study" data-night={night || undefined}>
      <nav className="icon-study__views t-body-s" aria-label="Icon studies">
        {Object.entries(pages).map(([id, [title]]) => (
          <button key={id} aria-current={view === id ? 'page' : undefined} onClick={() => write({ version: id })}>{title}</button>
        ))}
      </nav>
      <header className="icon-study__head">
        <div>
          <p className="icon-study__eyebrow t-label">Saadho · Brush study</p>
          <h1 className="t-title">{pages[view][1]}</h1>
        </div>
        <div className="icon-study__switch t-meta" role="group" aria-label="Background">
          <button aria-pressed={!night} onClick={() => write({ on: 'paper' })}>Paper</button>
          <button aria-pressed={night} onClick={() => write({ on: 'night' })}>Night</button>
        </div>
      </header>
      <p className="icon-study__intro t-body-s">{pages[view][2]}</p>
      {view === 'questions' && <QuestionChoices />}
      {view === 'social' && <SocialChoices />}
      {view === 'theater' && <FilmChoices />}
      {(view === 'compare' || view === 'share') && <ControlChoices night={night} comparingShare={view === 'share'} />}
    </div>
  );
};

export default {
  part: ['every/icons', 'every/signs', 'talks/to-theater'],
  tab: 'The Brush set',
  names: { questions: 'Questions and invitation', social: 'Social icons', theater: 'Play and Theater', share: 'Five ways to share', compare: 'All twelve controls' },
  notes: {
    questions: 'Try the leaf beside each question and the diya over the invitation. Each has five alternatives to the original flame.',
    social: 'Test the five footer marks together. The shape of the brush around them changes how much they stand out.',
    theater: 'Compare a wide screen, four corners, curtains, a print and two side strokes over the same two talks.',
    share: 'Try the five Share drawings beside Save and in the Brush set. The smaller one stands alone beside each sentence.',
    compare: 'Try a tapered reed, a lotus petal, a gold bead, a dry brush or a solid clay stamp. The first column keeps the drawings on the site.',
  },
  about: 'Still drawings in the brush of the Saadho wordmark, on paper and at night.',
  plays: null,
  on: ['paper', 'night'],
  wide: 'page',
  tile: { width: 1120 },
  versions: {
    questions: study('questions'),
    social: study('social'),
    theater: study('theater'),
    share: study('share'),
    compare: study('compare'),
  },
};
