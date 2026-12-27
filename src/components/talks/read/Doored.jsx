import { useCallback, useEffect, useRef, useState } from 'react';
import { ReadDoor } from './ReadDoor.jsx';
import { useSentences } from './useSentences.js';
import './doored.css';

/**
 * Reading what is said on a sheet over the page: on the page is only its door. The sheet isn't drawn, nor its painting
 * asked for, before a hand comes near it.
 * Sheet:   the design of the sheet, given all that a design of `read` is (README.md) and { sentences: useSentences's,
 *          door }, which useReadingSheet takes; null while its code is on the way
 * fetch(): asks for that code
 * Door:    what stands on the page: ReadDoor, or the one of a design of what the talk is about (../about/README.md)
 * the rest is given on to the sheet
 */
export function Doored({ Sheet, fetch, Door = ReadDoor, ...given }) {
  const { words, text, film, asked } = given;
  const sentences = useSentences(given);
  const { pieces, now } = sentences;
  const button = useRef(null);
  const [isNear, setNear] = useState(false);
  const [pressed, press] = useState(null);
  const [isOpen, setOpen] = useState(false);
  const near = useCallback(() => {
    fetch?.();
    setNear(true);
  }, [fetch]);
  // Who comes from a search for a word finds it open
  useEffect(() => {
    if (asked) near();
  }, [asked, near]);
  return (
    <section className="doored" aria-label={words.title}>
      <Door
        ref={button}
        words={words}
        film={film}
        sentences={sentences}
        said={pieces ? { name: `${text.language} ${now}`, text: pieces[now].text } : { name: `${text.language} 0`, text: text.begins }}
        lang={text.language}
        isGone={isOpen}
        onNear={near}
        onPress={(byKeys) => {
          near();
          press({ byKeys });
        }}
      />
      <h2 className="doored__name t-heading">{words.title}</h2>
      {!text.lines && <div className="doored__built">{text.built}</div>}
      {isNear && pieces && Sheet && <Sheet {...given} sentences={sentences} door={{ button, pressed, setOpen }} />}
    </section>
  );
}

/** A design of `read` made of a sheet whose code is there already, as those being tried are. */
export function doored(Sheet) {
  const Read = (given) => <Doored Sheet={Sheet} {...given} />;
  Read.displayName = `doored(${Sheet.name})`;
  Read.hasDoor = true;
  return Read;
}
