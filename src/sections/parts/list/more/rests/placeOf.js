/** What an article stands in its grid as: itself, or the item of a list that holds it. */
export const placeOf = (article) => article.closest('li') ?? article;
