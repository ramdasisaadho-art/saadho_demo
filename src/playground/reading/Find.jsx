import { PenIcon } from '#components/icons/PenIcon.jsx';
import { FindIn } from '#components/talks/read/FindIn.jsx';
import { WordButton } from '#components/talks/read/sheet/WordButton.jsx';
import './find.css';

/** "Find a word", or, once it is asked for, its field. reading: useReadingSheet's */
export const Find = ({ reading }) => {
  const { words, find } = reading.given;
  return find.isOpen ? (
    <div className="reading-find">
      <FindIn words={words} find={find} line />
    </div>
  ) : (
    <WordButton ref={find.button} icon={<PenIcon name="search" />} onClick={find.open}>
      {words.find}
    </WordButton>
  );
};
