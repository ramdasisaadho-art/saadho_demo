import { painting, said } from '../tools/shared/talkToRead.js';
import dusk from '#assets/paintings/valley-at-dusk.webp?url';
import { OpenCircle } from '#components/talks/OpenCircle.jsx';
import { StudyMark } from './StudyMark.jsx';
import { marks, shares } from '#studies/icons/marks.js';
import { brush, columns } from './useIconChoices.js';
import './examples.css';

const places = {
  forward: 'Read on, program links and form buttons',
  step: 'Moving between sentences or gallery photos',
  down: 'Subject menus and questions in a talk',
  search: 'Finding talks and searching the transcript',
  narrow: 'Language and length on a phone',
  close: 'Closing the reader or a sheet',
  save: 'Keeping a talk for later',
  share: 'Sharing a talk or a single sentence',
  link: 'Copying the address from the share sheet',
  tick: 'After a link has been copied',
  again: 'Playing a talk again at the end',
  exit: 'Leaving your account from the menu',
};

export function Examples({ chosen, focused, night, share }) {
  const sign = (name, reverse = false, size) =>
    <StudyMark name={name} column={chosen[name]} share={share} reverse={reverse} size={size} />;
  const { name, reverse, width } = marks[focused];
  const title = focused === 'share' && chosen.share === brush ? shares[share].title : columns[chosen[focused]];
  return (
    <aside className="icon-examples" aria-label="Your selection">
      <div className="icon-examples__proof" aria-live="polite" aria-atomic="true">
        <div className="icon-examples__large">
          {reverse && sign(focused, true, '62px')}
          {sign(focused, false, reverse ? '62px' : '78px')}
        </div>
        <p className="t-heading">{name} · {title}</p>
        <p className="t-body-s">{places[focused]}</p>
        <div className="icon-examples__actual t-meta">{sign(focused)} {width} px</div>
      </div>
      <div className="icon-examples__context">
        <p className="t-label">In the reader</p>
        <div className="icon-examples__rail">
          {sign('search', false, '17px')}
          {sign('step', true)}
          <span className="icon-examples__play"><OpenCircle mode="ready" /></span>
          {sign('step')}
          {sign('close')}
        </div>
        <div className="icon-examples__line t-body-s">
          {sign('save')} Save {sign('share')} Share
          <span className="icon-examples__more">Read on {sign('forward', false, '15px')}</span>
        </div>
        {focused === 'share' && (
          <p className="icon-examples__sentence t-statement-s">
            {said.en.find(([at]) => at === 195)?.[1].match(/^[^?]+\?/)?.[0]} {sign('share', false, '16px')}
          </p>
        )}
        <div className="icon-examples__land" style={{ backgroundImage: `url(${night ? dusk : painting.src})` }} />
      </div>
      <div className="icon-examples__search">
        <div className="icon-examples__field t-body-s">
          {sign('search')} <span>Talks</span> Every subject {sign('down')} {sign('narrow')}
        </div>
      </div>
    </aside>
  );
}
