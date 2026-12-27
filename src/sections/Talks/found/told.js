/** What tells most of why a talk is here: whole sentences written about it before the words a machine heard in it. */
const TELLS = ['question', 'subtitle', 'description', 'said', 'subject', 'title'];

/**
 * The one thing a closed card tells: { kind, text, marks, at }. Where only the title has the word, that is seen in the
 * title: then it is what the talk is about, with nothing lit, as in the list of talks.
 * finds: useFinds';  lead: the kind that is told first where there is one (may be left out)
 */
export function bestOf(finds, lead) {
  const { why, subtitle, questions, summary, said } = finds;
  const asked = questions.find(({ marks }) => marks);
  const found = {
    question: asked,
    subtitle,
    description: summary?.marks && summary,
    said,
    subject: why.kind === 'subject' && why,
    title: summary ?? questions[0] ?? { text: '' },
  };
  const kind = [lead === 'title' && subtitle ? 'subtitle' : lead, ...TELLS].find((one) => found[one]);
  const { text, marks, at } = found[kind];
  return { kind, text, marks, at };
}
