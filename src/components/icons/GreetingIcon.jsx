import { useEffect, useRef } from 'react';
import { Icon } from './Icon.jsx';
import { greet } from './iconHand.js';

/** An icon that moves once by itself as it comes into sight, and as a hand comes near the words it stands in. */
export function GreetingIcon(props) {
  const icon = useRef(null);
  // A study's own drawing may not have it
  useEffect(() => (icon.current ? greet(icon.current) : undefined), []);
  return <Icon ref={icon} {...props} />;
}
