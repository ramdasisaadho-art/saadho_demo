import { SearchField } from '#sections/parts/list/find/SearchField.jsx';
import { useHintComes } from '#sections/parts/list/find/useHintComes.js';
import './search-night.css';

/**
 * The head's search: a field in the night, under the title, the same at rest and in use. On a phone a
 * press takes the page; elsewhere nothing changes until a letter is typed.
 * What it is given: README.md, "Its parts".
 */
export function SearchNight({ words, search, choose, one, hint, field, finding, begin, close }) {
  useHintComes(field, hint);
  return <SearchField ref={field} {...{ words, search, choose }} subject={one} placeholder={hint} open={finding} onOpen={begin} onClose={close} className="search-night" />;
}
