import { memo } from 'react';

/** While `on`, what it holds stays as it was last drawn. */
export const Still = memo(({ children }) => children, (_, { on }) => on);
