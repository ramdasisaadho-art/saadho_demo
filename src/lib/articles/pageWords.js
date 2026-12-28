import { strictObject } from '../talks/strictObject.js';
import { line, words } from '../talks/features.js';

/** content/site/articles.yaml: the words with which an article is found. */
export const articlesPage = strictObject("The articles' page", {
  search: words('The search', 'label placeholder stop'),
  subjects: line,
  language: words('The language', 'name all en hi'),
  count: words('How many there are', 'all some one someOn oneOn everything'),
  none: words('When nothing is found', 'words chosen hint'),
});
