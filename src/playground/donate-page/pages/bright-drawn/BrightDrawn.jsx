import Bright from '../bright/Bright.jsx';

export { theme } from '../bright/Bright.jsx';

/** The lighter page (bright) with the other way of the light: each photograph is drawn by its own light first, in gold, and its shadows come last. */
export default function BrightDrawn(props) {
  return <Bright {...props} way="drawn" />;
}
