/**
 * The parts of an article's page that have more than one design, and the designs of each that the site has: the plain one first, which is the page
 * with nothing asked of it. Which of them the articles have is said in content/site/articles.yaml, `look`. What draws each: ArticleQuote.astro,
 * ArticleBold.astro, ArticleBetween.astro and ArticleStart.astro, for a part of the text; for the others their sheet, which goes by <html> (attributesOf).
 * The comment over a design is what the studies' panel says of it (src/studies/wordsOf.js).
 */
export const look = {
  parts: {
    // How the first paragraph begins
    start: {
      // As every other paragraph
      plain: {},
      // A large letter in clay, three lines high, set into the text. In Hindi it hangs from the text’s own upper line
      letter: {},
      // A clay capital two lines high with a touch of gold at its foot
      folio: {},
    },
    // A sentence set apart from the text
    quote: {
      // A small drawn quotation mark, the words, and a short stroke of the brush under them
      sign: {},
      // A very large, pale quotation mark in clay, out in the margin: two quiet drops of a full brush. Only the second’s foot reaches under the words
      'mark-edge': {},
      // Each quotation of an article on a white stroke that goes another way: to the right, in a bow, to the left, rising, and so on
      'every-way': {},
      // One white stroke of a very large calligraphy brush, solid and even under all the words. It leaves the paper behind them, in long and short streaks
      solid: {},
      // The same brush drawn from right to left: it is set down round behind the words, and runs dry before the first of them
      'solid-left': {},
      // One quotation to the right, the next to the left, and so on down the article
      'solid-alternating': {},
      // One white stroke of a very large calligraphy brush under the words, full and wet: it runs dry only behind them. A clay mark at its beginning
      full: {},
      // The same brush with less on it: from the middle on the paper shows between its hairs, in long fine streaks
      flying: {},
      // The same brush as the arm swings: the stroke rises to the right, in a slight bend
      slanting: {},
      // The same brush pulled down the page: set down round over the words, and dry under them, in long upright streaks
      down: {},
      // The same brush going up steeply, from the lower left to the upper right: one sees at once where it went
      rising: {},
      // The same brush in one wide, calm bow over the words, as the arm swings from the shoulder
      bow: {},
      // An ochre stroke drawn from left to right, with the clay quotation marks in the margin
      saffron: {},
    },
    // A short phrase in single quotation marks (lib/articles/terms.js)
    terms: {
      // As the words round it
      plain: {},
      // A little saffron under the word, as if still wet
      honey: {},
    },
    // What is leant on in the running text
    bold: {
      // A heavier letter in a darker ink
      heavier: {},
      // A pale stroke of ochre behind the words, line by line, with the dry brush our icons are drawn with; the letters are no thicker
      // than the rest
      'brush-stroke': {},
      // The site’s brush line under the words, in clay; the letters are no thicker than the rest
      'brush-line': {},
    },
    // What stands in slanted letters in the Markdown, *so*, and links in the text
    underline: {
      // Nothing is underlined but a link, with a fine line: the words are in a darker ink
      none: {},
    },
    // What stands before each line of a list
    bullets: {
      // A small round point in clay
      plain: {},
      // A small leaf in two colours, with a vein of paper
      folio: {},
    },
    // The figures of a numbered list
    numbers: {
      // In clay, as the text’s own
      plain: {},
      // Figures underlined in gold. Short names share a line where they fit
      folio: {},
    },
    // How the page begins
    head: {
      // All on the page's axis: the subject, the title, the day, the photo; Save and Share at the top
      centred: {},
      // The title large at the text's own edge; under it the subject, the day and the minutes, with Save and Share at the end of that line; then the photo
      left: {},
      // The title and photograph side by side where there is room, with a brush of gold before the subject
      folio: {},
    },
    // How the page ends: its blessing, who gives it, Save and Share
    end: {
      // On the text's two edges: the blessing and the name at one, Save and Share at the other
      edges: {},
      // The blessing with the name under it, and one ring of light that goes out from the last word as one gets there, as on still water. Then there are only the words
      ring: {},
      // The last words of a letter beside a lotus pressed into clay
      folio: {},
    },
    // How the smallest names an article has stand to their words
    headings: {
      // Each on a line of its own, in the serif
      line: {},
      // In the margin, in clay, each beside its own words for as long as one reads them; in a narrow window over them
      margin: {},
    },
    // What stands between two parts of the text
    between: {
      // Nothing but room
      room: {},
      // A stroke of clay with little ink: full where the brush is set down, then its hairs part and it leaves the paper
      dry: {},
      // One wet stroke: clay that ran into ochre, darker at its edge where it dried, and hardly more than water at the end
      wash: {},
    },
    // What the text is set in
    letters: {
      // The site's sans, 20px on a laptop, in lines of some 75 letters
      sans: {},
      // The titles' serif, a little larger, with more room between shorter lines of some 60 letters
      serif: {},
    },
  },
};

export const PARTS = Object.keys(look.parts);

/** The names of a part's designs. */
export const designsOf = (part) => Object.keys(look.parts[part]);

/** The page with nothing asked of it: { part: its plain design }. */
export const PLAIN = Object.fromEntries(PARTS.map((part) => [part, designsOf(part)[0]]));

/** The parts whose sheets go by <html>, or by whatever is round the page. (A quotation is drawn by its design; the sheets only have to know of one in the margin.) */
export const SHEETED = ['head', 'end', 'headings', 'between', 'letters', 'quote', 'terms', 'bullets', 'numbers'];

/** What a look says there: { 'data-article-head': 'left' }. A plain part says nothing. */
export const attributesOf = (chosen) => Object.fromEntries(SHEETED.filter((part) => (chosen[part] ?? PLAIN[part]) !== PLAIN[part]).map((part) => [`data-article-${part}`, chosen[part]]));
