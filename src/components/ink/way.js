/*
  The way of a hand that turns: through many places, each as far from the one before as they lie apart, for stroke() (brush.js).
*/

/**
 * points: [[x, y, breadth], …], close to each other
 * Gives { line, breadth, length }, as stroke() takes them, and placeOf(i): how far along point i lies, 0 to 1.
 */
export function wayThrough(points) {
  const far = [0];
  for (let i = 1; i < points.length; i++) far.push(far[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const length = far.at(-1);
  const on = (s) => {
    const along = s * length;
    let [low, high] = [0, points.length - 1];
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (far[middle] > along) high = middle;
      else low = middle;
    }
    const share = (along - far[low]) / (far[high] - far[low] || 1);
    return points[low].map((n, i) => n + (points[high][i] - n) * share);
  };
  return { line: (s) => on(s).slice(0, 2), breadth: (s) => on(s)[2], length, placeOf: (i) => far[i] / length };
}
