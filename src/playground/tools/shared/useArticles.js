import { useEffect, useState } from 'react';
import { fetched } from '#lib/fetched.js';

/** Every article, newest first, as a design of their page is given them (sections/Articles/ArticlesList.jsx), or null until they have come. */
export function useArticles() {
  const [articles, setArticles] = useState(null);
  useEffect(() => {
    let here = true;
    fetched('/playground/articles.json').then((list) => here && setArticles(list), console.error);
    return () => {
      here = false;
    };
  }, []);
  return articles;
}
