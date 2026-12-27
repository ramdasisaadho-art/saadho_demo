import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';

const drawn = (variant) => ({ go, state, ...props }) => (
  <Button variant={variant} iconAfter={<ArrowIcon />} {...props}>Register</Button>
);

export default {
  part: ['every/button'],
  tab: 'Its three kinds',
  names: { primary: 'Filled', tint: 'Outlined', text: 'Words alone' },
  about: 'Something to do: a clay fill, a clay wash, or words alone.',
  uses: { primary: '/programs/mahashivratri', tint: '/talks', text: '/programs/mahashivratri' },
  on: ['paper', 'sand', 'night', 'bright', 'dark', 'painting'],
  states: { 'at rest': {}, near: { as: 'hover' }, pressed: { as: 'hover active' }, 'by keyboard': { as: 'focus-visible' }, 'not now': { disabled: true } },
  ways: [['at rest', 'near'], ['near', 'pressed'], ['pressed', 'near'], ['near', 'at rest']],
  versions: { primary: drawn('primary'), tint: drawn('tint'), text: drawn('text') },
};
