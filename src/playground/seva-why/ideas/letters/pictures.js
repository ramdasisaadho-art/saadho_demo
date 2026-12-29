/*
  What the water is drawn from (water.js), taken off the page as it stands there: the letters where the browser has set them, and the photograph as it lies behind them.
*/

const blank = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });

/** An element's letters, each where it stands on the page. room: the box they are drawn in; sharp: how many points to a px. */
export function lettersOf(el, room, sharp) {
  const canvas = blank(room.width * sharp, room.height * sharp);
  const pen = canvas.getContext('2d');
  const { fontStyle, fontWeight, fontSize, fontFamily } = getComputedStyle(el);
  pen.scale(sharp, sharp);
  pen.font = `${fontStyle} ${fontWeight} ${fontSize} ${fontFamily}`;
  const { fontBoundingBoxAscent: rises } = pen.measureText('x');
  const range = document.createRange();
  const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const { currentNode: text } = texts;
    for (let i = 0; i < text.length; i += 1) {
      range.setStart(text, i);
      range.setEnd(text, i + 1);
      const { left, top, width } = range.getBoundingClientRect();
      if (width) pen.fillText(text.data[i], left - room.left, top - room.top + rises);
    }
  }
  return canvas;
}

/** Where all of a photograph lies as `object-fit: cover` lays it in the room: { x, y, w, h }, in px. */
export function coverOf(img, room) {
  const grows = Math.max(room.width / img.naturalWidth, room.height / img.naturalHeight);
  const [w, h] = [img.naturalWidth * grows, img.naturalHeight * grows];
  const [x, y] = getComputedStyle(img).objectPosition.split(' ').map((share) => parseFloat(share) / 100);
  return { x: (room.width - w) * x, y: (room.height - h) * y, w, h };
}

/** The photograph as it lies there. */
export function laid(img, room, sharp) {
  const canvas = blank(room.width * sharp, room.height * sharp);
  const pen = canvas.getContext('2d');
  const { x, y, w, h } = coverOf(img, room);
  pen.scale(canvas.width / room.width, canvas.height / room.height);
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(img, x, y, w, h);
  return canvas;
}

/** Which of its places have a letter in them, w wide. */
export function inkOf(letters, w, h) {
  const small = blank(w, h);
  const pen = small.getContext('2d', { willReadFrequently: true });
  pen.drawImage(letters, 0, 0, w, h);
  const { data } = pen.getImageData(0, 0, w, h);
  return Uint8Array.from({ length: w * h }, (_, i) => (data[i * 4 + 3] > 90 ? 1 : 0));
}
