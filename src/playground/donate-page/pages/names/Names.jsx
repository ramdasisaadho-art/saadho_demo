import { NamesFour } from './NamesFour.jsx';
import { NamesHero } from './NamesHero.jsx';
import { NamesOne } from './NamesOne.jsx';
import './names.css';

export const theme = 'dusk';

/** The first screen and the section after it. A photograph stands among the words of each name one can give to, and further down the four have become one. */
export default function Names({ words }) {
  const { hero, dana, bar, form } = words;
  return (
    <main className="names">
      <div className="page-part">
        <NamesHero key={hero.slides.length} hero={hero} offer={bar.button} often={form.tabs} />
      </div>
      <div className="page-part">
        <NamesOne dana={dana} causes={hero.slides.map(({ key }) => key)}>
          <NamesFour items={dana.items} />
        </NamesOne>
      </div>
    </main>
  );
}
