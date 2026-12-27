import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';

const drawn = (variant) => ({ go, state, ...props }) => (
  <Button variant={variant} iconAfter={<ArrowIcon />} {...props}>Register</Button>
);

export default {
  part: ['every/button'],
  tab: 'Its three kinds',
  names: { primary: 'Filled', tint: 'Outlined', text: 'Words alone' },
  notes: {
    primary: 'For the one thing a page asks of you: there should be only one in sight. Go near it and watch the arrow and the light.',
    tint: 'For the second thing to do: only an outline, so it doesn’t call as loudly as the filled one.',
    text: 'The quietest: no shape at all, a line under the words. For what one may also leave.',
  },
  about: 'Something to do: a clay fill, a clay wash, or words alone.',
  uses: { primary: '/programs/mahashivratri', tint: '/talks', text: '/programs/mahashivratri' },
  on: ['paper', 'sand', 'night', 'bright', 'dark', 'painting'],
  states: { 'at rest': {}, near: { as: 'hover' }, pressed: { as: 'hover active' }, 'by keyboard': { as: 'focus-visible' }, 'not now': { disabled: true } },
  ways: [['at rest', 'near'], ['near', 'pressed'], ['pressed', 'near'], ['near', 'at rest']],
  versions: { primary: drawn('primary'), tint: drawn('tint'), text: drawn('text') },
};
