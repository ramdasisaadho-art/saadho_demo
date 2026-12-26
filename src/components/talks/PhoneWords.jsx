import './phone-words.css';

/** Words that are said shorter on a phone, where a row has less room. children: as they are elsewhere */
export const PhoneWords = ({ short, children }) => (
  <>
    <span className="phone-words__whole">{children}</span>
    <span className="phone-words__short">{short}</span>
  </>
);
