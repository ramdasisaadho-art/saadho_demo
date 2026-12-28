/** Words that are markup already (blocksOf.js, `html`), in the element a style gives them: <Words as="h2" id={id} className="…" html={html} /> */
export const Words = ({ as: Tag = 'p', html, ...props }) => <Tag {...props} dangerouslySetInnerHTML={{ __html: html }} />;
