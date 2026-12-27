import { ShareDoors } from '#components/talks/ShareDoors.jsx';
import { DoorsCard } from './DoorsCard.jsx';
import { DoorsHalves } from './DoorsHalves.jsx';
import { DoorsPill } from './DoorsPill.jsx';
import { DoorsRound } from './DoorsRound.jsx';
import { DoorsRow } from './DoorsRow.jsx';
import './sheet.css';

const words = {
  whatsapp: 'WhatsApp',
  copy: 'Copy the link',
  copied: 'Copied',
  notCopied: 'It could not be copied. Here is the link',
};

/** On the share menu's paper. Pressed, WhatsApp is sent and goes nowhere. Only the site's own has “not copied”. */
const drawn = (Doors, given) => ({ go, state, isSent, ...props }) => (
  <div className="doors-sheet">
    <Doors
      words={words}
      url="https://saadho.org/talks/the-mask-has-become-your-identity"
      whatsapp={{
        href: '#sent',
        'data-greets': '',
        'data-sent': isSent ? '' : undefined,
        onClick: (e) => { e.preventDefault(); go('sent'); },
      }}
      onCopy={() => go('copied')}
      {...given}
      {...props}
    />
  </div>
);

export default {
  part: ['talk/share'],
  tab: 'Its first two buttons',
  names: {
    gold: 'Gold, and an outline',
    clay: 'Clay, and an outline',
    paper: 'Two outlines',
    green: 'WhatsApp’s own green',
    halves: 'One pill in two halves',
    row: 'Words on a line',
    round: 'Round signs, words under',
    card: 'Two small cards',
  },
  notes: {
    gold: 'WhatsApp is filled with soft gold and the link has an outline: one is a little more than the other.',
    clay: 'WhatsApp is as strong as the main button of a page. It is seen first; look whether it is too loud in so small a menu.',
    paper: 'Two outlines, both the same: neither is more than the other. Only the clay edge of the first one is stronger.',
    green: 'As the outlines, but the sign has WhatsApp’s own green. It is known at once, and the only green on the site.',
    halves: 'One pill with a line in the middle: two things to do, one shape.',
    row: 'No shape at all, only signs and words in the letters of a title. The quietest; look whether it still says “press me”.',
    round: 'Large round signs with their names under them, like the row below in the menu.',
    card: 'Two small tiles with the sign in a circle. The largest place to press.',
  },
  tile: { width: 440 },
  uses: { gold: '/talks/the-mask-has-become-your-identity' },
  on: ['paper', 'sand'],
  states: {
    'at rest': {},
    near: { as: 'hover' },
    pressed: { as: 'hover active' },
    'by keyboard': { as: 'focus-visible' },
    sent: { isSent: true },
    copied: { copying: 'copied' },
    'not copied': { copying: 'failed' },
  },
  ways: [['at rest', 'near'], ['near', 'pressed'], ['at rest', 'sent'], ['at rest', 'copied'], ['copied', 'at rest']],
  wide: true,
  versions: {
    gold: drawn(ShareDoors),
    clay: drawn(DoorsPill, { look: 'clay' }),
    paper: drawn(DoorsPill, { look: 'paper' }),
    green: drawn(DoorsPill, { look: 'green' }),
    halves: drawn(DoorsHalves),
    row: drawn(DoorsRow),
    round: drawn(DoorsRound),
    card: drawn(DoorsCard),
  },
};
