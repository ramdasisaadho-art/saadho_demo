/** Something comes from where it was seen, another size there: `box` is its rectangle then. Returns the animation. */
export function travel(el, box, { duration, easing }) {
  const to = el.getBoundingClientRect();
  return el.animate(
    { transform: [`translate(${box.left - to.left}px, ${box.top - to.top}px) scale(${box.width / to.width})`, 'none'], transformOrigin: ['0 0', '0 0'] },
    { duration, easing, fill: 'backwards' },
  );
}
