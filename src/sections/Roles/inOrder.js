/** The roles in the order they stand in: by their `order`, those without one last, and else by their keys. */
export const inOrder = (roles) => [...roles].sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.key.localeCompare(b.key));
