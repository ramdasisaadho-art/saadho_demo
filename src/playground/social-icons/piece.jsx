import { BrandSign } from '#components/icons/BrandSign.jsx';
import { Icon } from '#components/icons/Icon.jsx';
import { LineEnvelope, ToneEnvelope } from './Envelopes.jsx';
import { LampSign } from './LampSign.jsx';
import '../tools/shared/brand-colours.css';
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
/** The footer's own: a print in clay, moved by the page's hand (iconHand.js), so only by a true pointer. */
const Stamp = ({ name }) => <Icon name={name} className="social-icons__stamp" />;
const drawn = (Sign, { look, InFooter = Sign } = {}) => ({ isSent, isDone }) => {
  const props = { 'data-sent': isSent ? '' : undefined, 'data-done': isDone ? '' : undefined };
  return (
    <div className={look}>
      {row(InFooter, FOOTER, 'ring', props)}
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
                <LampSign name="email" ground={ground} />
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
  notes: {
    lamp: 'Each lights up in gold as you come near, and makes one small movement of its own: the envelope opens, the plane sets off. Go over them one by one.',
    'brand colours': 'As you come near, each takes its company’s own colour. Known at once, but they are the loudest colours on the page.',
    written: 'As you come near, the sign is written again as if by a brush. The stroke takes half a second. The clay stamps above are the footer’s: go over them yourself, one by one.',
    envelopes: 'Only the envelope, in three ways: how the letter in it shows as you come near.',
  },
  tile: { state: 'near' },
  about: 'The brands’ marks on gold, as in the share menu, and in a ring, as the footer had them before its clay stamps. Each lights up like a small lamp.',
  uses: { written: '/talks/the-mask-has-become-your-identity' },
  on: ['paper', 'sand'],
  states: { 'at rest': {}, near: { as: 'hover' }, pressed: { as: 'hover active' }, gone: { as: 'hover', isSent: true }, 'by keyboard': { as: 'focus-visible' }, copied: { as: 'hover', isDone: true } },
  ways: [['at rest', 'near'], ['near', 'pressed'], ['near', 'gone'], ['near', 'at rest']],
  versions: { envelopes, 'brand colours': drawn(LampSign, { look: 'social-icons-brands' }), written: drawn(BrandSign, { InFooter: Stamp }), lamp: drawn(LampSign) },
};
