/**
 * The subjects offered first (`first` in content/site/talks.yaml), by the short names they have where a few
 * stand together (`short` there): "Fear" for "Fear & Depression".
 * Given what a head is given (src/sections/parts/list/find/README.md).
 */
export const quickWords = ({ first, words }) => first.map((subject) => ({ ...subject, name: words.short[subject.key] ?? subject.name }));
