/*
  How high an article's large first letter is (StartLetter.astro): three lines, or two (start-letter.css, --most), or as many as there are beside it, for no sheet can count them. A few
  lines of script in the page itself, right after the text (ArticlePage.astro), so that it is right before it is seen, and again whenever the
  paragraph is another width or its letters are others.
*/
{
  const paragraph = document.querySelector('.article-text > p:has(> .start-letter)');
  if (paragraph) {
    const linesIn = () => {
      const words = document.createRange();
      words.selectNodeContents(paragraph);
      words.setStartAfter(paragraph.querySelector('.article-start__plain'));
      const all = [...words.getClientRects()].filter(({ width }) => width > 0);
      return Math.round((Math.max(...all.map((r) => r.bottom)) - Math.min(...all.map((r) => r.top))) / parseFloat(getComputedStyle(paragraph).lineHeight) + 0.2);
    };
    const fit = () => {
      const letter = paragraph.querySelector(':scope > .start-letter');
      if (!letter) return;
      paragraph.removeAttribute('data-rises');
      let high = 3;
      paragraph.style.setProperty('--high', high);
      while (high > 2 && linesIn() < high) paragraph.style.setProperty('--high', (high -= 1));
      paragraph.toggleAttribute('data-rises', !letter.matches('.start-letter--hindi') && linesIn() < 2);
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(paragraph);
    // (another design of it, in the studies)
    watch.observe(paragraph.querySelector(':scope > .start-letter'));
    document.fonts.ready.then(fit);
  }
}
