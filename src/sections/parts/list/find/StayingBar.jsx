import { useBarContext } from '#components/ListContext.js';

/**
 * What stays at hand once a head has gone by. It is a part of its own, `bar` (README.md, "The bar that stays"): a head
 * asks for it with the props told there, and the design that is chosen draws it.
 */
export function StayingBar(props) {
  const { Bar } = useBarContext();
  return <Bar {...props} />;
}
