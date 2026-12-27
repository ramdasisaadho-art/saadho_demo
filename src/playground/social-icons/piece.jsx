import { BrandSign } from '#components/icons/BrandSign.jsx';
import { LineEnvelope, ToneEnvelope } from './Envelopes.jsx';
import { WrittenSign } from './WrittenSign.jsx';
import './social-icons.css';

const FOOTER = ['youtube', 'instagram', 'facebook', 'linkedin', 'email'];
const SHARE = ['whatsapp', 'facebook', 'x', 'telegram', 'email', 'link'];

const row = (Sign, names, ground, props) => (
  <ul className={`social-icons social-icons--${ground}`}>
    {names.map((name) => (
      <li key={name}>
        <button type="button" data-greets="" aria-label={name} {...props}>
          <Sign name={name} ground={ground} />
        </button>
      </li>
    ))}
  </ul>
);
const drawn = (Sign, look) => ({ isSent, isDone }) => {
  const props = { 'data-sent': isSent ? '' : undefined, 'data-done': isDone ? '' : undefined };
  return (
    <div className={look}>
      {row(Sign, FOOTER, 'ring', props)}
      {row(Sign, SHARE, 'disc', props)}
    </div>
  );
};

const ENVELOPES = { line: LineEnvelope, tones: ToneEnvelope };
const envelopes = ({ isSent }) =>
  ['ring', 'disc'].map((ground) => (
    <ul key={ground} className={`social-icons social-icons--${ground}`}>
      {['solid', 'line', 'tones'].map((kind) => {
        const Drawing = ENVELOPES[kind];
        return (
          <li key={kind}>
            <button type="button" data-greets="" aria-label={`Email, ${kind}`} data-sent={isSent ? '' : undefined}>
              {Drawing ? (
                <span className={`brand-sign brand-sign--${ground}`}><span className="brand-sign__drop" /><Drawing /></span>
              ) : (
                <BrandSign name="email" ground={ground} />
              )}
            </button>
          </li>
        );
      })}
    </ul>
  ));

export default {
  part: ['every/signs', 'talk/signs'],
  tab: 'With the pointer on them',
  names: {
    lamp: 'Lit gold, one small movement',
    'brand colours': 'Their own colours',
    written: 'Written again by the brush',
    envelopes: 'Three envelopes for email',
  },
  tile: { state: 'near' },
  about: 'The brands’ marks, as in the footer (a ring) and in the share menu (gold). Each is a small lamp, with one movement that tells what it is.',
  uses: { lamp: '/talks/the-mask-has-become-your-identity' },
  on: ['paper', 'sand'],
  states: { 'at rest': {}, near: { as: 'hover' }, pressed: { as: 'hover active' }, gone: { as: 'hover', isSent: true }, 'by keyboard': { as: 'focus-visible' }, copied: { as: 'hover', isDone: true } },
  ways: [['at rest', 'near'], ['near', 'pressed'], ['near', 'gone'], ['near', 'at rest']],
  versions: { envelopes, 'brand colours': drawn(BrandSign, 'social-icons-brands'), written: drawn(WrittenSign), lamp: drawn(BrandSign) },
};
