import './ease-fourth-word.css';

/**
 * One word that turns into another, letter by letter: “Donate” into “Dāna”. A letter both have in the same place stays; one that differs gives its place to
 * the other's; what the first has beyond the second goes. Each letter is a box of its own, as wide in the one word as in the other, so that what stays stands
 * in exactly the same place in both.
 * was, is: the two words;  side: which of them stands here ('was' is the one that changes as one scrolls: ease-fourth.css)
 */
export function EaseFourthWord({ was, is, side }) {
  const [from, to] = [[...was], [...is]];
  return (
    <span className="ease-fourth-word" data-side={side} aria-hidden="true">
      {from.map((letter, i) => {
        const other = to[i];
        if (other === letter) return <span key={i} className="ease-fourth-word__stays">{letter}</span>;
        if (other === undefined) return side === 'was' && <span key={i} className="ease-fourth-word__goes">{letter}</span>;
        return (
          <span key={i} className="ease-fourth-word__turns">
            <span className="ease-fourth-word__goes">{letter}</span>
            <span className="ease-fourth-word__comes">{other}</span>
          </span>
        );
      })}
      {to.slice(from.length).map((letter, i) => (
        <span key={`more-${i}`} className="ease-fourth-word__comes">{letter}</span>
      ))}
    </span>
  );
}
