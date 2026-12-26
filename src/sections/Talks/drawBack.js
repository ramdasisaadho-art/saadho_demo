/**
 * Where a card's film goes as it draws back into the corner (CardsDetails): how far (--x, --y) and how
 * small (--k), told to the card. How small it is there, and how far from the corner, is its CSS's to say.
 */
export function drawBack(card) {
  const film = card.querySelector('.card-details__film');
  const { offsetWidth: width, offsetHeight: height } = film;
  if (!width) return;
  const said = getComputedStyle(card);
  const px = (name) => parseFloat(said.getPropertyValue(name));
  const scale = px('--small') / width;
  card.style.setProperty('--k', scale);
  card.style.setProperty('--x', `${card.offsetWidth - px('--in') - px('--small') - film.offsetLeft}px`);
  card.style.setProperty('--y', `${card.offsetHeight - px('--in') - height * scale - film.offsetTop}px`);
}
