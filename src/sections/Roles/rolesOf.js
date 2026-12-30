/** The order they stand in: by their `order`, those without one last, and else by their keys. */
const inOrder = (a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.key.localeCompare(b.key);

/** Each line with words on it is a paragraph; the empty ones between them are only for whoever writes. */
const paragraphs = (words) => (words ?? '').split('\n').map((line) => line.trim()).filter(Boolean);

/**
 * The open roles as every design of them is given them, on the site and in the playground: in their order, and each with its description in two,
 * which in its file is one, `intro`: { …, intro: its first paragraph, which opens the role, about: [those after it], none if there are none }.
 * files: what the roles' files say (role.js), each with its key
 */
export const rolesOf = (files) =>
  [...files].sort(inOrder).map((role) => {
    const [intro = '', ...about] = paragraphs(role.intro);
    return { ...role, intro, about };
  });
